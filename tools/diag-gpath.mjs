import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9445, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:791});
const reach=async(idx)=>{
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3600);
  for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;});}catch(e){} if(!c)break; await sleep(450);}
  await page.evaluate(i=>{location.hash='#/dars/kg1-ar-letters/'+i;},idx); await sleep(2400);
  for(let s=0;s<9;s++){
    const st=await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
      const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0];
      return {canvas:!!(n&&n.querySelector('canvas')), locked:b?!!b.disabled:false};});
    if(st.canvas&&st.locked) return true;
    if(st.locked){ const sk=await page.evaluate(()=>{const vis=x=>x.offsetParent!==null;
        const b=[...document.querySelectorAll('#app button')].filter(vis).find(x=>/قلتها|تخطى|مش مسموح|بنكمّل/.test((x.textContent||'').trim()));
        if(b){b.click(); return 1;} return 0;}); if(!sk) return false; await sleep(950); continue; }
    await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();}); await sleep(750);
  }
  return false;
};
const WANT=process.argv.slice(2).length?process.argv.slice(2).map(Number):[1,10,7,6];
const NAME={1:'ب',10:'ن',7:'س',6:'د'};
for (const idx of WANT) { const label=NAME[idx]||String(idx);
  if(!await reach(idx)){ console.log(label,'— مش وصلت'); continue; }
  const pts=await page.evaluate(()=>{
    const cvs=[...document.querySelectorAll('.step-node canvas')];
    for(const c of cvs){ let el=c; for(let d=0;d<8&&el;d++){ if(typeof el.__pts==='function'){
      /* نقاط gPath في إحداثيات الكانفس الداخلية (0..canvas.width) — لازم تتقاس
         على مقاس العرض الفعلي، مش تتضاف لـleft زي ما __pt بتعمل */
      const r=c.getBoundingClientRect(), kx=r.width/c.width, ky=r.height/c.height;
      const g=window.__guide||[];
      return g.map(function(x){ return [r.left + x.p[0]*kx, r.top + x.p[1]*ky, x.c||0]; });
    } el=el.parentElement; } }
    return [];});
  const strokes={};
  pts.forEach(p=>{ (strokes[p[2]]=strokes[p[2]]||[]).push([p[0],p[1]]); });
  const keys=Object.keys(strokes);
  /* صباع حقيقي: خطوة ٢–٣px لكل حدث و١٢ms بينهم — مش قفزة بين نقطتين */
  const dense=(arr,step)=>{ const out=[[arr[0][0],arr[0][1]]];
    for(let i=1;i<arr.length;i++){ const a=arr[i-1], b=arr[i];
      const d=Math.hypot(b[0]-a[0],b[1]-a[1]); const n=Math.max(1,Math.ceil(d/step));
      for(let j=1;j<=n;j++) out.push([a[0]+(b[0]-a[0])*j/n, a[1]+(b[1]-a[1])*j/n]); }
    return out; };
  /* نقطة البداية لازم تكون بداية الشوط الحقيقية (__pts) — من غيرها grab بتفضل false */
  const starts=await page.evaluate(()=>{const cvs=[...document.querySelectorAll('.step-node canvas')];
    for(const c of cvs){let el=c; for(let d=0;d<8&&el;d++){ if(typeof el.__pts==='function'){
      const n=(el.__count?el.__count():0), out=[];
      for(let k=0;k<n;k++){ const pts=el.__pts(k)||[]; out.push(pts.length?[pts[0][0],pts[0][1]]:null); }
      return out; } el=el.parentElement; }} return [];});
  for(const k of keys){
    const arr=strokes[k]; if(arr.length<2){ await page.mouse.click(arr[0][0],arr[0][1]); await sleep(300); continue; }
    const st0=starts[+k]; if(st0){ arr.unshift(st0); }
    const line=dense(arr,4);
    await page.mouse.move(line[0][0],line[0][1]); await sleep(30);
    await page.mouse.down(); await sleep(60);
    for(const p of line.slice(1)){ await page.mouse.move(p[0],p[1]); await sleep(10); }
    await page.mouse.up(); await sleep(350);
  }
  const st=await page.evaluate(()=>{const cvs=[...document.querySelectorAll('.step-node canvas')];
    for(const c of cvs){ let el=c; for(let d=0;d<8&&el;d++){ if(typeof el.__guide==='function') return el.__guide(); el=el.parentElement; } }
    return null;});
  const sv=await page.evaluate(()=>{const cvs=[...document.querySelectorAll('.step-node canvas')];
    for(const c of cvs){ let el=c; for(let d=0;d<8&&el;d++){ if(typeof el.__state==='function') return el.__state(); el=el.parentElement; } }
    return null;});
  if(process.env.DBG) console.log('  أول ٣ نقاط:',JSON.stringify(pts.slice(0,3).map(p=>[Math.round(p[0]),Math.round(p[1]),p[2]])));
  console.log(label,'· gPath',pts.length,'نقطة ·',keys.length,'ضربة (',keys.map(k=>strokes[k].length).join('/'),') · بعد الرسم:',JSON.stringify(st),'· won',sv?sv.won:'?','progress',sv?sv.progress:'?');
}
await br.close(); srv.kill();
