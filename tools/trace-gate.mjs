import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8995, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
page.on('pageerror',e=>console.log('PAGEERROR',e.message));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{location.hash='#/trace/ar/0'});
await sleep(3000);
const st=()=>page.evaluate(()=>{const cv=document.querySelector('.gt-canvas'); const h=document.querySelector('.trace-hint'); return {prog:cv?cv.getAttribute('data-progress'):null, si:cv?cv.getAttribute('data-stroke'):null, hint:(h&&h.textContent||'').trim()};});
console.log('start', JSON.stringify(await st()));
const draw=async(k)=>{ await page.evaluate(async(k)=>{
  const host=[...document.querySelectorAll('*')].find(e=>e.__pts&&e.__count); const cv=host.querySelector('canvas');
  const pts=host.__pts(k);
  const pe=(t,x,y)=>new PointerEvent(t,{bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,pointerId:1,pointerType:'touch',isPrimary:true,buttons:1,pressure:0.5});
  cv.dispatchEvent(pe('pointerdown',pts[0][0],pts[0][1]));
  for(let i=1;i<pts.length;i++){ cv.dispatchEvent(pe('pointermove',pts[i][0],pts[i][1])); await new Promise(r=>setTimeout(r,14)); }
  cv.dispatchEvent(pe('pointerup',pts[pts.length-1][0],pts[pts.length-1][1]));
  await new Promise(r=>setTimeout(r,350));
}, k); await sleep(700); };
await draw(0);
console.log('after column', JSON.stringify(await st()));
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/خلصت/.test(x.textContent||'')); if(b)b.click();});
await sleep(700);
console.log('after خلصت', JSON.stringify(await st()));
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/امسح/.test(x.textContent||'')); if(b)b.click();});
await sleep(900);
console.log('after امسح', JSON.stringify(await st()));
await draw(0); await draw(1);
console.log('after both', JSON.stringify(await st()));
await br.close(); srv.kill();
