import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9121, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2,hasTouch:true,isMobile:true});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(400);}
await page.evaluate(()=>{try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
await sleep(3200);
// go to write step
const idx=await page.evaluate(()=>{
  const w=document.querySelector('.steps');
  for(let i=0;i<8;i++){ try{w.__show(i)}catch(e){} if(document.querySelector('.tp-canvas')&&document.querySelector('.tp-canvas').getBoundingClientRect().height>50) return i; }
  return -1;
});
await sleep(500);
const before=await page.evaluate(()=>{const d=document.querySelector('.step-dot[aria-current="true"],.step-dot.on'); const t=document.querySelector('.steps-foot .step-idx, .step-count'); const n=document.querySelector('.steps-next');
  return {dot:document.body.innerText.match(/خطوة\s*\S+\s*\/\s*\S+/)?.[0]||null, nextDisabled:n?!!n.disabled:null};});
console.log('WRITE_IDX',idx,'BEFORE',JSON.stringify(before));
const box=await page.evaluate(()=>{const c=document.querySelector('.tp-canvas'); const r=c.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height};});
console.log('CANVAS',JSON.stringify({x:Math.round(box.x),y:Math.round(box.y),w:Math.round(box.w),h:Math.round(box.h)}));
// drag inside the canvas: horizontal sweep then vertical, like a child tracing
// scribble يغطّي اللوحة كلها زي طفل بيمسح بإيده
await page.touchscreen.touchStart(box.x+6, box.y+6);
for(let row=0; row<22; row++){
  const y=box.y+6+row*5;
  for(let i=0;i<40;i++){ const x=box.x+6+i*(box.w-12)/39; await page.touchscreen.touchMove(x,y); }
  await sleep(12);
}
await page.touchscreen.touchEnd();
await sleep(900);
const after=await page.evaluate(()=>{const n=document.querySelector('.steps-next'); const t=document.body.innerText.match(/خطوة\s*\S+\s*\/\s*\S+/)?.[0]||null;
  return {step:t, nextDisabled:n?!!n.disabled:null, canvasH:document.querySelector('.tp-canvas')?Math.round(document.querySelector('.tp-canvas').getBoundingClientRect().height):null};});
console.log('AFTER',JSON.stringify(after));
await page.screenshot({path:'/tmp/tpdrag.png'});
await br.close(); srv.kill();
