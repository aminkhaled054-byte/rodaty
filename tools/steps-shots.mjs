import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8977, B='http://127.0.0.1:'+PORT;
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
await page.screenshot({path:'test-artifacts/step1.png'});
const b2=await page.evaluate(()=>{const b=document.querySelector('.say-again'); if(!b)return null; const r=b.getBoundingClientRect(); return {x:r.left,y:r.top,w:r.width,h:r.height,txt:(b.textContent||'').trim()};});
console.log('AGAIN '+JSON.stringify(b2));
if(b2){ await page.screenshot({path:'test-artifacts/step2-sayagain.png', clip:{x:Math.max(0,b2.x-4),y:Math.max(0,b2.y-4),width:Math.min(360,b2.w+8),height:b2.h+8}}); }
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b)b.click();});
await sleep(2400);
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b)b.click();});
await sleep(2600);
await page.screenshot({path:'test-artifacts/step3.png'});
console.log('DOT '+await page.evaluate(()=>{const d=document.querySelector('.step-dot.is-on'); return d?+d.dataset.step:null;}));
await browser.close(); srv.kill();
