import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9026, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
const out=[];
for(const n of [1,2,3,4,5]){
  await page.evaluate((k)=>{const d=document.querySelector('.step-dot[data-step="'+k+'"]'); if(d)d.click();}, n);
  await sleep(2200);
  const r=await page.evaluate(()=>{const nx=[...document.querySelectorAll('.steps-next')].filter(x=>x.offsetParent)[0]; const lk=[...document.querySelectorAll('.steps-lock')].filter(x=>x.offsetParent)[0];
    return {step:(document.querySelector('.step-dot.is-on')||{}).dataset?document.querySelector('.step-dot.is-on').dataset.step:null, disabled:nx?nx.disabled:null, txt:nx?nx.textContent.trim():null, bg:nx?getComputedStyle(nx).backgroundColor:null, lock:lk?lk.textContent.trim():null};});
  out.push(r);
}
console.log(JSON.stringify(out));
await br.close(); srv.kill();
