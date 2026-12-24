/* probe-gpath.mjs — قياس على مسار المحرّك الحقيقي (gPath = window.__guide) باللمس.
   القاعدة: grab لازم تبقى true، وإلا القياس INVALID. */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9456, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const page=await br.newPage(); await page.setViewport({width:360,height:791,isMobile:true,hasTouch:true});
try{ const cdp=await page.createCDPSession(); await cdp.send('Network.setBypassServiceWorker',{bypass:true}); }catch(eB){}
const IDX=+(process.argv[2]||1);
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3600);
for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تمام|يلا/.test(x.textContent||'')&&x.offsetParent!==null); if(b){b.click();return 1;} return 0;});}catch(e){} if(!c)break; await sleep(900);}
await page.evaluate(i=>{location.hash='#/dars/kg1-ar-letters/'+i;},IDX); await sleep(2400);
/* نوصل لخطوة الكتابة */
for(let s=0;s<9;s++){
  const st=await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
    const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0];
    return {canvas:!!(n&&n.querySelector('canvas')), locked:b?!!b.disabled:false};});
  if(st.canvas&&st.locked) break;
  if(st.locked){ const sk=await page.evaluate(()=>{const vis=x=>x.offsetParent!==null;
      const b=[...document.querySelectorAll('#app button')].filter(vis).find(x=>/قلتها|تخطى|مش مسموح|بنكمّل/.test((x.textContent||'')));
      if(b){b.click(); return 1;} return 0;}); if(!sk) break; await sleep(950); continue; }
  await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();});
  await sleep(1100);
}
/* الكانفس اللي عليه __state هو نفسه اللي بنقيس عليه — مش أول كانفس في الصفحة */
const geo=()=>page.evaluate(()=>{const cvs=[...document.querySelectorAll('.step-node canvas')];
  for(const c of cvs){let el=c; for(let d=0;d<8&&el;d++){ if(typeof el.__state==='function'){
    const r=c.getBoundingClientRect(); return {left:r.left,top:r.top,w:r.width,h:r.height,cw:c.width,ch:c.height}; } el=el.parentElement; }}
  return null;});
const st=()=>page.evaluate(()=>{const cvs=[...document.querySelectorAll('.step-node canvas')];
  for(const c of cvs){let el=c; for(let d=0;d<8&&el;d++){ if(typeof el.__state==='function'){ const s=el.__state(); return {grab:s.grab,si:s.si,idx:s.idx,prog:s.progress,won:s.won}; } el=el.parentElement; }} return null;});
const guide=()=>page.evaluate(()=>Array.isArray(window.__guide)?window.__guide.map(g=>({c:g.c,p:g.p})):null);

if(process.env.SHOT){ try{ await page.evaluate(()=>{const n=document.querySelector('.step-node'); if(n) n.scrollIntoView({block:'center'});}); await sleep(500); await page.screenshot({path:process.env.SHOT}); console.log('SHOT',process.env.SHOT); }catch(eSh){ console.log('SHOT FAIL',eSh.message); } }
let G=await guide();
let pre=await st();
let tapped=false;
if(!G||!G.length){ /* لمسة خفيفة في المركز تولّد المسار (المحرّك بيبنيه أول لمسة) */
  const q=await geo(); await page.touchscreen.touchStart(q.left+q.w/2,q.top+q.h/2); await sleep(40);
  await page.touchscreen.touchEnd(); await sleep(500); tapped=true; G=await guide(); }
const q=await geo();
/* إحداثيات المسار ممكن تكون داخلية (٦٠٨) أو CSS (٣٠٤) — بنستنتج من أكبر رقم */
let mx=0,my=0; for(const g of G){ if(g.p[0]>mx)mx=g.p[0]; if(g.p[1]>my)my=g.p[1]; }
const internal = (mx>q.w*1.05||my>q.h*1.05);
const kx = internal ? q.w/q.cw : 1, ky = internal ? q.h/q.ch : 1;
console.log('أقصى إحداثي في المسار:',Math.round(mx),Math.round(my),'⇒',internal?'داخلي':'CSS');
const sx=p=>q.left+p[0]*kx, sy=p=>q.top+p[1]*ky;
console.log('درس',IDX,'| guide',G?G.length:0,'نقطة | مصدر',await page.evaluate(()=>window.__guideSrc||'?'),'| لمسة تمهيدية',tapped);
console.log('قبل:',JSON.stringify(pre),'| canvas',q.cw+'x'+q.ch,'معروض',Math.round(q.w)+'x'+Math.round(q.h),'| rect',JSON.stringify(q));
console.log('أول ٣ نقاط شاشة:',JSON.stringify(G.slice(0,3).map(g=>[Math.round(sx(g.p)),Math.round(sy(g.p))])));
if(!G||!G.length){ console.log('INVALID: مفيش مسار'); await br.close(); srv.kill(); process.exit(0); }
/* تجميع المسار في ضربات بالترتيب */
const strokes=[]; let cur=null;
for(const g of G){ if(!cur||cur.c!==g.c){ cur={c:g.c,pts:[]}; strokes.push(cur);} cur.pts.push(g.p); }
console.log('ضربات المسار:',strokes.length);
for(const s of strokes){ const a=s.pts[0], b=s.pts[s.pts.length-1];
  console.log('  c='+s.c,'نقط='+s.pts.length,'بداية=('+Math.round(sx(a))+','+Math.round(sy(a))+')','نهاية=('+Math.round(sx(b))+','+Math.round(sy(b))+')'); }
if(process.env.ALIGN==='1'){
  const r=await page.evaluate(()=>{ const c=document.querySelector('.step-node canvas'); const rc=c.getBoundingClientRect();
    return { k: c.width/rc.width, a: window.__align&&window.__align(c.width/rc.width), gch: window.__gch||null }; });
  console.log('ALIGN', r.gch, JSON.stringify(r.a), 'k='+r.k.toFixed(2));
}
if(process.env.BEST==='1'){
  await page.evaluate(()=>{const n=document.querySelector('.step-node'); if(n) n.scrollIntoView({block:'center'});}); await sleep(600);
  const st2=strokes[1]?strokes[1].pts[0]:null;
  const out=await page.evaluate(()=>({ tol: window.__dbgTol&&window.__dbgTol(), at0: window.__dbgAt&&window.__dbgAt(0), at1: window.__dbgAt&&window.__dbgAt(1), at2: window.__dbgAt&&window.__dbgAt(2), at3: window.__dbgAt&&window.__dbgAt(3) }));
  console.log('TOL/BEST عند بداية الضربة ٢:', JSON.stringify(out));
}
if(process.env.DUMP==='1'){
  const sh=await page.evaluate(()=>{ const S=window.STROKES||{}; const k=window.__gch||'د';
    return {gch:k, keys:Object.keys(S).filter(x=>x==='د'||x===k), entry:(S[k]||null), len:(S[k]||[]).length}; });
  console.log('gch=',sh.gch,'| عدد أجزاء STROKES[gch]=',sh.len,'|',JSON.stringify(sh.entry).slice(0,300));
  const g=await page.evaluate(()=>window.__guide.map(x=>({c:x.c,p:x.p})));
  let out=[]; for(let i=0;i<g.length;i++){ const prev=i?g[i-1].p:g[i].p; const d=Math.hypot(g[i].p[0]-prev[0],g[i].p[1]-prev[1]);
    out.push(i+' c'+g[i].c+' ('+Math.round(g[i].p[0]+q.left)+','+Math.round(g[i].p[1]+q.top)+') خطوة='+Math.round(d)); }
  console.log(out.slice(22,36).join('\n'));
  const gaps=out.filter(x=>+x.split('خطوة=')[1]>20); console.log('قفزات >٢٠px:',gaps.join(' | ')||'مفيش');
}
if(process.env.NO_TRACE==='1'){ console.log('وضع الهندسة بس — مفيش رسم'); await br.close(); srv.kill(); process.exit(0); }
if(process.env.SCRIBBLE==='1'){
  const x0=q.left+10,x1=q.left+q.w-10,y0=q.top+10,y1=q.top+q.h-10;
  await page.touchscreen.touchStart(x0,y0); await sleep(40);
  let row=0;
  for(let y=y0;y<=y1;y+=14){ const a=row%2?x1:x0,b=row%2?x0:x1;
    for(let x=a;(row%2?x>=b:x<=b);x+=(row%2?-6:6)){ await page.touchscreen.touchMove(x,y); await sleep(8); }
    row++; }
  await page.touchscreen.touchEnd(); await sleep(600);
  console.log('SCRIBBLE خربشة كاملة ⇒', JSON.stringify(await st()));
  await br.close(); srv.kill(); process.exit(0);
}
if(process.env.REVERSE==='1'){ strokes.reverse(); strokes.forEach(s=>s.pts.reverse()); }
if(process.env.HALF==='1'){ strokes.length=1; strokes[0].pts=strokes[0].pts.slice(0,Math.ceil(strokes[0].pts.length/2)); }
for(let k=0;k<strokes.length;k++){
  /* الكانفس بيتحرك مع السكرول أثناء الرسم — نقرا مكانه قبل كل ضربة */
  const qq=await geo(); if(qq){ q.left=qq.left; q.top=qq.top; q.w=qq.w; q.h=qq.h; }
  const pts=strokes[k].pts.map(p=>[sx(p),sy(p)]);
  const dense=[pts[0]];
  for(let i=1;i<pts.length;i++){ const a=pts[i-1],b=pts[i]; const d=Math.hypot(b[0]-a[0],b[1]-a[1]); const n=Math.max(1,Math.ceil(d/3));
    for(let j=1;j<=n;j++) dense.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]); }
  if(dense.length<2){ await page.touchscreen.touchStart(dense[0][0],dense[0][1]); await sleep(80); await page.touchscreen.touchEnd(); await sleep(400); }
  else{
    await page.touchscreen.touchStart(dense[0][0],dense[0][1]); await sleep(60);
    for(const p of dense.slice(1)){ await page.touchscreen.touchMove(p[0],p[1]); await sleep(12); }
    await page.touchscreen.touchEnd(); await sleep(450);
  }
  console.log(' ضربة',k+1,'('+dense.length+'ن):',JSON.stringify(await st()));
}
console.log('النهاية:',JSON.stringify(await st()));
{ const q2=await geo(); console.log('RECT قبل:',JSON.stringify(q),'| بعد:',JSON.stringify(q2)); }
if(process.env.GD==='1'){ const gd=await page.evaluate(()=>window.__gd||[]);
  const tail=gd.slice(-8); console.log('GD آخر ٨:', JSON.stringify(tail));
  const moved=gd.filter(x=>x.m).length; console.log('GD عدد:',gd.length,'| اتحرك:',moved); }
if(process.env.MV==='1'){ const mv=await page.evaluate(()=>window.__mv||[]);
  const stuck=mv.filter(x=>x.si===1).slice(0,10); console.log('MV عدد:',mv.length,'| أول ١٠ بعد si=1:',JSON.stringify(stuck)); }
if(process.env.DBG==='1'){
  const d=await page.evaluate(()=>window.__dbg||[]);
  console.log('DBG عدد الحركات:',d.length);
  const moved=d.filter(x=>x.m).length; console.log('اتحرك:',moved,'| واقف:',d.length-moved);
  console.log('آخر ١٢:',JSON.stringify(d.slice(-12)));
  const firstStop=d.findIndex(x=>!x.m); if(firstStop>=0) console.log('أول وقفة عند حركة',firstStop,':',JSON.stringify(d.slice(Math.max(0,firstStop-3),firstStop+4)));
}
await br.close(); srv.kill();
