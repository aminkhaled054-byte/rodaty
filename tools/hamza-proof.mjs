import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8979, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1100);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3000);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(800);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b)b.click();});
await sleep(2400);
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b)b.click();});
await sleep(2600);
const r=await page.evaluate(async ()=>{
  const host=[...document.querySelectorAll('*')].find(e=>e.__pts&&e.__count);
  if(!host) return {err:'no host'};
  const cv=host.querySelector('canvas')||host;
  const n=host.__count();
  const p1=host.__pts(1);           /* مسار الهمزة (الضربة التانية) */
  const st0=host.__state();
  function pe(t,x,y){ return new PointerEvent(t,{bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,pointerId:1,pointerType:'touch',isPrimary:true,buttons:1,pressure:0.5}); }
  async function drag(pts){ cv.dispatchEvent(pe('pointerdown',pts[0][0],pts[0][1]));
    for(let i=1;i<pts.length;i++){ cv.dispatchEvent(pe('pointermove',pts[i][0],pts[i][1])); await new Promise(r=>setTimeout(r,12)); }
    cv.dispatchEvent(pe('pointerup',pts[pts.length-1][0],pts[pts.length-1][1])); await new Promise(r=>setTimeout(r,300)); }
  /* ١) العمود الأول بالسحب */
  await drag(host.__pts(0));
  const afterCol=host.__state();
  /* ٢) دوسة واحدة على أول نقطة الهمزة — لازم ما تكمّلش */
  cv.dispatchEvent(pe('pointerdown',p1[0][0],p1[0][1]));
  await new Promise(r=>setTimeout(r,250));
  const tapDown=host.__state();
  cv.dispatchEvent(pe('pointerup',p1[0][0],p1[0][1]));
  await new Promise(r=>setTimeout(r,250));
  const tapUp=host.__state();
  /* ٣) سحب كامل على الهمزة مع قياس التقدّم */
  cv.dispatchEvent(pe('pointerdown',p1[0][0],p1[0][1]));
  const marks={};
  for(let i=1;i<p1.length;i++){
    cv.dispatchEvent(pe('pointermove',p1[i][0],p1[i][1]));
    await new Promise(r=>setTimeout(r,12));
    const f=i/(p1.length-1);
    if(!marks.p25 && f>=0.25) marks.p25=host.__state().progress;
    if(!marks.p50 && f>=0.5) marks.p50=host.__state().progress;
  }
  cv.dispatchEvent(pe('pointerup',p1[p1.length-1][0],p1[p1.length-1][1]));
  await new Promise(r=>setTimeout(r,300));
  marks.end=host.__state();
  return {strokes:n, hamzaPoints:p1.length, progressStart:st0.progress, afterColumnDrag:afterCol.progress, tapDownOnly:tapDown.progress, tapUpOnly:tapUp.progress, hamzaDrag:marks,
    firstThree:p1.slice(0,3), lastPoint:p1[p1.length-1]};
});
console.log(JSON.stringify(r,null,1));
await browser.close(); srv.kill();
