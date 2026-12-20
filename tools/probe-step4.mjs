import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8993, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2600);
for(let i=0;i<5;i++){
  const d=await page.evaluate(()=>({
    balloons:[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent).length,
    opt:[...document.querySelectorAll('.opt')].filter(b=>b.offsetParent).map(b=>(b.textContent||'').trim().slice(0,12)),
    pic:[...document.querySelectorAll('.ge-pic')].filter(b=>b.offsetParent).length,
    seq:(document.querySelector('.play-seq')||{}).textContent||'',
    head:(document.querySelector('.steps-body')||{}).innerText?.slice(0,180)||'',
    celeb:!!document.querySelector('.celeb-card')
  }));
  console.log(i, JSON.stringify(d));
  await sleep(1500);
}
await br.close(); srv.kill();
