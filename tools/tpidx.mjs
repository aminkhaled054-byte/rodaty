import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9123, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
page.on('console',m=>{const t=m.text(); if(/pad_done/.test(t)) console.log('LOG',t);});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(400);}
await page.evaluate(()=>{try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
await sleep(3200);
const info=await page.evaluate(()=>{
  const w=document.querySelector('.steps');
  const cards=[...w.querySelectorAll('.step-card')];
  const wi=cards.findIndex(c=>c.querySelector('.tp-ghost'));
  // اعرض الخطوة اللي بعد اللوحة واقرأ العنوان
  try{ w.__show(wi+1); }catch(e){}
  const shown=[...w.querySelectorAll('.step-card')].findIndex(c=>c.offsetParent);
  const heads=[...w.querySelectorAll('.step-card')].map(c=>(c.querySelector('.step-h')||{}).textContent||'');
  return {cards:cards.length, writeIdx:wi, shownAfter:shown, heads};
});
console.log('INFO', JSON.stringify(info));
await br.close(); srv.kill();
