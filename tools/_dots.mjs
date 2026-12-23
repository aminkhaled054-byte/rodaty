import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9092, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:791,deviceScaleFactor:3});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3200);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(700);}
await page.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/11';}); await sleep(3400);
await page.evaluate(()=>{try{window.__lessonSteps.__show(3);}catch(e){}}); await sleep(2000);
const d=await page.evaluate(()=>{
  const dots=[...document.querySelectorAll('.step-dot')].map(d=>{const cs=getComputedStyle(d);return {cls:d.className, bg:cs.backgroundColor, w:Math.round(d.getBoundingClientRect().width), x:Math.round(d.getBoundingClientRect().left)};});
  const sub=document.querySelector('.letter-page .sub')||document.querySelector('.sub');
  const star=[...document.querySelectorAll('*')].filter(e=>e.children.length===0&&/نجمة/.test(e.textContent||''))[0];
  return {dots, sub:sub?sub.textContent:null, star:star?star.textContent:null};
});
console.log(JSON.stringify(d,null,1));
const box=await page.evaluate(()=>{const r=document.querySelector('.steps-dots').getBoundingClientRect(); return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)};});
await page.screenshot({path:'/downloads/dots-zoom.png', clip:{x:box.x-4,y:box.y-6,width:box.w+8,height:box.h+12}});
await br.close(); srv.kill();
