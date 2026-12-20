import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9015, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="5"]'); if(d)d.click();});
await sleep(2400);
// q1 correct
await page.evaluate(()=>{const c=[...document.querySelectorAll('.quiz-q')].filter(x=>x.offsetParent)[0];const a=c.getAttribute('data-answer');[...c.querySelectorAll('.quiz-o')].forEach(o=>{if(o.textContent.trim()===a)o.click();});});
await sleep(1200);
// q2 wrong -> screenshot
await page.evaluate(()=>{const c=[...document.querySelectorAll('.quiz-q')].filter(x=>x.offsetParent)[0];const a=c.getAttribute('data-answer');const os=[...c.querySelectorAll('.quiz-o')];const w=os.find(o=>o.textContent.trim()!==a); if(w)w.click();});
await sleep(140);
await page.screenshot({path:'test-artifacts/step5-wrong-360x745.png'});
await sleep(900);
// q2 correct -> overlay
await page.evaluate(()=>{const c=[...document.querySelectorAll('.quiz-q')].filter(x=>x.offsetParent)[0];const a=c.getAttribute('data-answer');[...c.querySelectorAll('.quiz-o')].forEach(o=>{if(o.textContent.trim()===a)o.click();});});
await sleep(1400);
await page.screenshot({path:'test-artifacts/step5-end-360x745.png'});
const t=await page.evaluate(()=>{const e=document.querySelector('.celeb-title'); const r=e?e.getBoundingClientRect():null; return {txt:e?e.textContent:null, w:r?Math.round(r.width):null, ws:e?getComputedStyle(e).wordSpacing:null, counter:(document.querySelector('#star-count')||{textContent:'?'}).textContent.trim()};});
console.log(JSON.stringify(t));
await br.close(); srv.kill();
