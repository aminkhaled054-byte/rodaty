import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9029, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2400);
// wrong
await page.evaluate(()=>{const t=(window.__lessonGame||{}).target; const bs=[...document.querySelectorAll('.balloon')].filter(x=>x.offsetParent); const w=bs.find(x=>(x.getAttribute('data-letter')||x.textContent.trim())!==t); if(w)w.click();});
await sleep(140);
await page.screenshot({path:'test-artifacts/game-wrong.png'});
const w=await page.evaluate(()=>{const h=document.querySelector('.balloon-head'); const b=[...document.querySelectorAll('.balloon')].find(x=>x.classList.contains('is-shake')); return {head:h?h.textContent:null, shaking:!!b};});
await sleep(1200);
// correct
await page.evaluate(()=>{const t=(window.__lessonGame||{}).target; const b=[...document.querySelectorAll('.balloon')].filter(x=>x.offsetParent).find(x=>(x.getAttribute('data-letter')||x.textContent.trim())===t); if(b)b.click();});
await sleep(150);
await page.screenshot({path:'test-artifacts/game-right.png'});
const r=await page.evaluate(()=>{const b=[...document.querySelectorAll('.balloon')].find(x=>x.classList.contains('is-ok')); const f=document.querySelector('.cel-fly'); const h=document.querySelector('.balloon-head');
  return {swell:!!b, scale:b?getComputedStyle(b).transform:null, flyStar:!!f, head:h?h.textContent:null};});
console.log(JSON.stringify({wrong:w, right:r}));
await br.close(); srv.kill();
