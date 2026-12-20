import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9113, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
page.on('console',m=>{ const t=m.text(); if(/listen|voice|Voice|complete/i.test(t)) console.log('LOG:',t.slice(0,120)); });
page.on('pageerror',e=>console.log('PAGEERR:',String(e).slice(0,160)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}}); await sleep(3000);
const info=await page.evaluate(()=>{
  const vis=e=>!!e&&e.offsetParent!==null;
  const cards=[...document.querySelectorAll('.step-card')];
  const dots=[...document.querySelectorAll('.step-dot')].map(d=>d.getAttribute('data-step'));
  const w=document.querySelector('.steps');
  return {cards:cards.length, dots, stepsDone: w&&w.__done?[0,1,2,3,4,5,6,7].map(i=>{try{return w.__done(i)?1:0}catch(e){return 'x'}}):'no-fn',
    voice: !!window.Voice, idx: (window.Voice&&Voice.__idxLen)?Voice.__idxLen:null};
});
console.log('INFO', JSON.stringify(info));
await sleep(8000);
const after=await page.evaluate(()=>{
  const w=document.querySelector('.steps'); const next=document.querySelector('.steps-foot .steps-next');
  return {done0: w&&w.__done?w.__done(0):null, nextDisabled: next?!!next.disabled:null};
});
console.log('AFTER8s', JSON.stringify(after));
await br.close(); srv.kill();
