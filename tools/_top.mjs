import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9093, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:791,deviceScaleFactor:3});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3200);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(700);}
await page.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/11';}); await sleep(3400);
await page.evaluate(()=>{try{window.__lessonSteps.__show(3);}catch(e){}}); await sleep(2000);
const info=await page.evaluate(()=>{
  const g=(s)=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return {t:e.textContent.trim(), x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)};};
  return {crumb:g('.crumb'), head:g('.lesson-head'), dotsRow:g('.steps-dots'), star:g('.star-chip')};
});
console.log(JSON.stringify(info));
await page.screenshot({path:'/downloads/top-zoom.png', clip:{x:0,y:0,width:360,height:150}});
await br.close(); srv.kill();
