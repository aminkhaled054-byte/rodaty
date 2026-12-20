import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8963, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage(); await page.setViewport({width:680,height:680,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3200);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(900);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(3000);
const r=await page.evaluate(()=>{
  const g=s=>{const e=document.querySelector(s); if(!e)return null; const b=e.getBoundingClientRect(); const cs=getComputedStyle(e);
    return {sel:s, box:[Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)], color:cs.color, bg:cs.backgroundColor, op:cs.opacity, z:cs.zIndex, disp:cs.display, vis:cs.visibility, txt:(e.textContent||'').trim().slice(0,20)};};
  return [g('.listen-step .say-again'), g('.listen-step .steps-next'), g('.listen-step .say-along'), g('.listen-step .step-card'), g('#tabs')];
});
console.log(JSON.stringify(r,null,1));
await page.screenshot({path:'test-artifacts/sa-dbg.png'});
await browser.close(); srv.kill();
