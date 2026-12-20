import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9201, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true});
await page.evaluateOnNewDocument(()=>{ window.__p=[]; const A=window.Audio; window.Audio=function(s){ try{window.__p.push({t:Date.now(),s:String(s)});}catch(e){} return new A(s); }; });
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(1500);
try{ await page.waitForFunction(()=>window.App&&window.App.state,{timeout:15000}); }catch(e){}
try{await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});}catch(e){}
await sleep(1000);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{Students.skipAsk&&Students.skipAsk()}catch(e){}});
const t0=await page.evaluate(()=>Date.now());
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/1')}catch(e){location.hash='#/dars/pre-letters/1'}}); await sleep(2000);
await page.evaluate(()=>{try{App.go('#/book/pre-letters')}catch(e){location.hash='#/book/pre-letters'}}); await sleep(9000);
const played=await page.evaluate(()=>window.__p.map(x=>x.s.split('/').pop().split('?')[0]));
console.log(JSON.stringify({played, t0}, null, 1));
await br.close(); srv.kill();
