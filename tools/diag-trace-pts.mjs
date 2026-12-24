import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9439, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:791});
const reach=async(idx)=>{
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3800);
  for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;});}catch(e){} if(!c)break; await sleep(500);}
  await page.evaluate(i=>{location.hash='#/dars/kg1-ar-letters/'+i;},idx); await sleep(2600);
  for(let s=0;s<9;s++){
    const st=await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
      const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0];
      return {canvas:!!(n&&n.querySelector('canvas')), locked:b?!!b.disabled:false};});
    if(st.canvas&&st.locked) return true;
    if(st.locked){ const sk=await page.evaluate(()=>{const vis=x=>x.offsetParent!==null;
        const b=[...document.querySelectorAll('#app button')].filter(vis).find(x=>/قلتها|تخطى|مش مسموح|بنكمّل/.test((x.textContent||'').trim()));
        if(b){b.click(); return 1;} return 0;}); if(!sk) return false; await sleep(1000); continue; }
    await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();}); await sleep(800);
  }
  return false;
};
for (const [idx,label] of [[6,'د'],[7,'س']]) {
  const ok=await reach(idx);
  if(!ok){ console.log(label,'— مش وصلت لخطوة المسار'); continue; }
  const info=await page.evaluate(()=>{
    let cv=document.querySelector('.step-node canvas'),inst=null;
    for(let d=0;d<6&&cv;d++){ if(typeof cv.__pts==='function'){inst=cv;break;} cv=cv.parentElement; }
    if(!inst) return {none:1};
    const n=inst.__count?inst.__count():0; const strokes=[];
    for(let k=0;k<n;k++){ const pts=inst.__pts(k)||[];
      const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]);
      strokes.push({pts:pts.length, x0:Math.round(Math.min(...xs)), x1:Math.round(Math.max(...xs)),
        y0:Math.round(Math.min(...ys)), y1:Math.round(Math.max(...ys))}); }
    const r=cv.getBoundingClientRect();
    return {strokes:n, detail:strokes, canvas:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)},
      state:inst.__state?inst.__state():null};});
  console.log(label, JSON.stringify(info));
  // نرسم كل ضربة ونسجّل الحالة بعدها
  if(info.detail){
    for(let k=0;k<info.detail.length;k++){
      const pts=await page.evaluate(kk=>{let cv=document.querySelector('.step-node canvas'),inst=null;
        for(let d=0;d<6&&cv;d++){ if(typeof cv.__pts==='function'){inst=cv;break;} cv=cv.parentElement; }
        return inst.__pts(kk);},k);
      /* كثافة زي صباع طفل: ٦ نقاط بين كل نقطتين، ١٢ms لكل نقرة */
      const dense=[]; for(let q=0;q<pts.length-1;q++){ for(let t=0;t<8;t++){ const a=pts[q],b=pts[q+1],u=t/6;
        dense.push([a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u]); } } dense.push(pts[pts.length-1]);
      const p0=dense[0]; await page.mouse.move(p0[0],p0[1]); await page.mouse.down(); await sleep(60);
      for(const p of dense.slice(1)){ await page.mouse.move(p[0],p[1]); await sleep(55); }
      await page.mouse.up(); await sleep(450);
      const st=await page.evaluate(()=>{let cv=document.querySelector('.step-node canvas'),inst=null;
        for(let d=0;d<6&&cv;d++){ if(typeof cv.__state==='function'){inst=cv;break;} cv=cv.parentElement; }
        return {state:inst&&inst.__state?inst.__state():null, ink:window.__inkVerdict||null, dbg:window.__inkDbg||null};});
      console.log('  بعد الضربة',k+1,':',JSON.stringify(st));
    }
  }
}
await br.close(); srv.kill();
