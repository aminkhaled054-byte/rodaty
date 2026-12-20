import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8983, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1100);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3000);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(800);}
/* ١) نولّي المستوى null ونروح الرئيسية */
await page.evaluate(()=>{ App.state.curLevel = null; App.go('#/home'); });
await sleep(400);
const a=await page.evaluate(()=>({skel:!!document.querySelector('.screen-skeleton'), cards:document.querySelectorAll('.subj-grid .cell, .book-card, .dc-card').length, lvl:App.state.curLevel}));
/* ٢) نرجّع المستوى pre — لازم يرسم لوحده من غير ما نعمل go */
await page.evaluate(()=>{ App.state.curLevel='pre'; });
await sleep(1200);
const b2=await page.evaluate(()=>({skel:!!document.querySelector('.screen-skeleton'), cards:document.querySelectorAll('.subj-grid .cell, .book-card, .dc-card').length, lvl:App.state.curLevel, title:(document.querySelector('.page-title')||{}).textContent||''}));
console.log('NULL_STATE '+JSON.stringify(a));
console.log('READY_STATE '+JSON.stringify(b2));
await browser.close(); srv.kill();
