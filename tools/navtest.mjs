import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9189, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true});
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(2400);
try{await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});}catch(e){}
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{Students.skipAsk&&Students.skipAsk()}catch(e){}});
/* شاشة الكتاب */
await page.evaluate(()=>{try{App.go('#/book/pre-letters')}catch(e){location.hash='#/book/pre-letters'}}); await sleep(1600);
const cards=await page.evaluate(()=>[...document.querySelectorAll('.dars-card')].slice(0,3).map(a=>({href:a.getAttribute('href'),t:(a.querySelector('.dc-t')||{}).textContent})));
console.log('كروت أول ٣:', JSON.stringify(cards));
/* دوس على الكارت الأول */
const clicked=await page.evaluate(()=>{const a=document.querySelector('.dars-card'); if(!a)return null; a.click(); return a.getAttribute('href');});
await sleep(2200);
const after=await page.evaluate(()=>({hash:location.hash, title:(document.querySelector('.step-h')||{}).textContent||'', letter:(document.querySelector('.say-along .sa-ch')||{}).textContent||'', img:(document.querySelector('.pre-ill img')||{}).src||''}));
console.log('بعد الدوس على الكارت الأول:', JSON.stringify({clicked, after}));
/* عدّاد الخطوات */
const lbl=await page.evaluate(()=>{const e=document.querySelector('.stp-n'); return e? e.textContent : 'مفيش .stp-n';});
console.log('عدّاد الخطوات:', lbl);
await br.close(); srv.kill();
