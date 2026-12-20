import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8945, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage(); await page.setViewport({width:680,height:680,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3500);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(900);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0');}catch(e){location.hash='#/dars/pre-letters/0';}});
for(let w=0;w<14;w++){const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(500);}
await sleep(1200);
await page.evaluate(()=>{const w=document.querySelector('.steps'); if(w&&w.__show)w.__show(1);}); await sleep(1400);
const info=await page.evaluate(()=>{const c=document.querySelector('.sa-letter-card'); if(!c) return {found:false};
  const r=c.getBoundingClientRect(); return {found:true, w:Math.round(r.width), h:Math.round(r.height), cls:c.className};});
console.log(JSON.stringify(info));
await page.screenshot({path:'test-artifacts/card-680x680.png'});
await browser.close(); srv.kill();
