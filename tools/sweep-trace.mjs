/* sweep-trace.mjs — لفّة واحدة على كل الراوتات: الحرف من الشاشة + قياس التتبع لكل حرف.
   الاستخدام: node tools/sweep-trace.mjs 1-30   أو   node tools/sweep-trace.mjs 1,6,7 */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9458, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const arg=process.argv[2]||'1-30';
let routes=[];
if(arg.includes('-')){ const [a,b]=arg.split('-').map(Number); for(let i=a;i<=b;i++) routes.push(i); }
else routes=arg.split(',').map(Number);

const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const rows=[];
for(const IDX of routes){
  let row={route:IDX, letter:'?', si:null, d:null, adv:null, rel:null, prog:null, won:null, err:null};
  let page=null;
  try{
    page=await br.newPage(); await page.setViewport({width:360,height:791,isMobile:true,hasTouch:true});
    await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3000);
    for(let g=0;g<4;g++){ try{ const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تمام/.test(x.textContent||'')&&x.offsetParent!==null); if(b){b.click();return 1;} return 0;}); if(!c)break; }catch(e){} await sleep(700); }
    await page.evaluate(i=>{location.hash='#/dars/kg1-ar-letters/'+i;},IDX); await sleep(2200);
    for(let s=0;s<9;s++){
      const st=await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
        const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0];
        return {canvas:!!(n&&n.querySelector('canvas')), locked:b?!!b.disabled:false};});
      if(st.canvas&&st.locked) break;
      if(st.locked){ const sk=await page.evaluate(()=>{const vis=x=>x.offsetParent!==null;
          const b=[...document.querySelectorAll('#app button')].filter(vis).find(x=>/قلتها|تخطى|مش مسموح|بنكمّل/.test((x.textContent||'')));
          if(b){b.click(); return 1;} return 0;}); if(!sk) break; await sleep(900); continue; }
      await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();});
      await sleep(1000);
    }
    const head=await page.evaluate(()=>{const t=e=>((e&&e.textContent)||'').trim().replace(/\s+/g,' ');
      const c=[...document.querySelectorAll('*')].filter(e=>/^حرف /.test(t(e))&&t(e).length<20&&e.children.length===0)[0]; return c?t(c):'?';});
    row.letter=head.replace('حرف ','');
    await page.evaluate(()=>{const n=document.querySelector('.step-node'); if(n) n.scrollIntoView({block:'center'});});
    /* استقرار الليّأوت: التطبيق بينادي fit() على ٣٠ms و٢٠٠ms بعد التركيب.
       لو الرسم بدأ قبلهم، القياس بيقع على هندسة قديمة. نستنى لحد ما المكان يثبت. */
    {
      let prev=null, stable=0, tries=0;
      while(stable<2 && tries<25){ await sleep(120); tries++;
        const cur=await page.evaluate(()=>{const cvs=[...document.querySelectorAll('.step-node canvas')];
          for(const c of cvs){let el=c; for(let d=0;d<8&&el;d++){ if(typeof el.__state==='function'){ const r=c.getBoundingClientRect(); return [Math.round(r.left),Math.round(r.top),Math.round(r.width)]; } el=el.parentElement; }} return null;});
        if(cur&&prev&&cur.join()===prev.join()) stable++; else stable=0;
        prev=cur; }
      await sleep(400);
    }
    const G=await page.evaluate(()=>Array.isArray(window.__guide)?window.__guide.map(g=>({c:g.c,p:g.p})):null);
    const q=await page.evaluate(()=>{const cvs=[...document.querySelectorAll('.step-node canvas')];
      for(const c of cvs){let el=c; for(let d=0;d<8&&el;d++){ if(typeof el.__state==='function'){ const r=c.getBoundingClientRect(); return {left:r.left,top:r.top,w:r.width,h:r.height,cw:c.width,ch:c.height}; } el=el.parentElement; }} return null;});
    if(!G||!G.length||!q){ row.err='NO_GUIDE'; rows.push(row); await page.close(); continue; }
    let mx=0,my=0; for(const g of G){ if(g.p[0]>mx)mx=g.p[0]; if(g.p[1]>my)my=g.p[1]; }
    const internal=(mx>q.w*1.05||my>q.h*1.05);
    const kx=internal?q.w/q.cw:1, ky=internal?q.h/q.ch:1;
    const sx=p=>q.left+p[0]*kx, sy=p=>q.top+p[1]*ky;
    const strokes=[]; let cur=null;
    for(const g of G){ if(!cur||cur.c!==g.c){ cur={c:g.c,pts:[]}; strokes.push(cur);} cur.pts.push(g.p); }
    const geoNow=()=>page.evaluate(()=>{const cvs=[...document.querySelectorAll('.step-node canvas')];
      for(const c of cvs){let el=c; for(let d=0;d<8&&el;d++){ if(typeof el.__state==='function'){ const r=c.getBoundingClientRect(); return {left:r.left,top:r.top,w:r.width,h:r.height,cw:c.width,ch:c.height}; } el=el.parentElement; }} return null;});
    for(const st2 of strokes){
      const qq=await geoNow(); if(qq&&qq.w>50){ q.left=qq.left; q.top=qq.top; q.w=qq.w; q.h=qq.h; }
      const pts=st2.pts.map(p=>[sx(p),sy(p)]);
      const dense=[pts[0]];
      for(let i=1;i<pts.length;i++){ const a=pts[i-1],b=pts[i]; const d=Math.hypot(b[0]-a[0],b[1]-a[1]); const n=Math.max(1,Math.ceil(d/3));
        for(let j=1;j<=n;j++) dense.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]); }
      if(dense.length<2){ await page.touchscreen.touchStart(dense[0][0],dense[0][1]); await sleep(70); await page.touchscreen.touchEnd(); await sleep(350); }
      else{ await page.touchscreen.touchStart(dense[0][0],dense[0][1]); await sleep(50);
        for(const p of dense.slice(1)){ await page.touchscreen.touchMove(p[0],p[1]); await sleep(10); }
        await page.touchscreen.touchEnd(); await sleep(350); }
    }
    const fin=await page.evaluate(()=>{const cvs=[...document.querySelectorAll('.step-node canvas')];
      for(const c of cvs){let el=c; for(let d=0;d<8&&el;d++){ if(typeof el.__state==='function'){ const s=el.__state(); return {si:s.si,prog:s.progress,won:s.won}; } el=el.parentElement; }} return null;});
    const mv=await page.evaluate(()=>window.__mv||[]);
    const maxd=mv.length?Math.max.apply(null,mv.map(x=>x.d)):null;
    const ds=mv.map(x=>x.d).sort((a,b)=>a-b);
    const medd=ds.length?ds[Math.floor(ds.length/2)]:null;
    const lastd=mv.length?mv[mv.length-1].d:null;
    row.med=medd; row.last=lastd; row.nmv=mv.length;
    const atStall=mv.length?mv[mv.length-1]:null;
    row.si=fin?fin.si:null; row.prog=fin?fin.prog:null; row.won=fin?fin.won:null;
    row.d=maxd; row.stall_si=atStall?atStall.si:null;
    row.adv=await page.evaluate(()=>window.__dbgTol?window.__dbgTol().adv:null);
    row.rel=await page.evaluate(()=>window.__dbgTol?window.__dbgTol().rel:null);
  }catch(e){ row.err=(e.message||'ERR').slice(0,60); }
  rows.push(row);
  try{ if(page) await page.close(); }catch(e){}
}
console.log('route | حرف | si | maxd | medd | lastd | nmv | adv | rel | prog | won | err');
for(const r of rows) console.log([r.route,r.letter,r.si,r.d,r.med,r.last,r.nmv,r.adv,r.rel,r.prog,r.won,r.err||''].join(' | '));
await br.close(); srv.kill();
