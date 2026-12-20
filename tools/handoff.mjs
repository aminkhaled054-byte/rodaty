import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9019, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,160)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2600);
// play balloons: click target 3 rounds
for(let r=0;r<3;r++){
  const ok=await page.evaluate(()=>{const t=(window.__lessonGame||{}).target; const bs=[...document.querySelectorAll('.balloon')]; const b=bs.find(x=>x.getAttribute('data-letter')===t); if(b){b.click();return true;} return false;});
  await sleep(1300);
}
for(let i=0;i<10;i++){
  const s=await page.evaluate(()=>{const c=[...document.querySelectorAll('.step-card')].filter(x=>x.offsetParent)[0]; return {txt:(c?c.textContent:'').slice(0,70), lg:window.__lessonGame?window.__lessonGame.kind:null, balloon:document.querySelectorAll('.balloon').length, prog:(document.querySelector('.play-prog')||{}).textContent};});
  console.log(i, JSON.stringify(s));
  await sleep(700);
}
await br.close(); srv.kill();
