import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9017, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2600);
const a=await page.evaluate(()=>{
  const bs=[...document.querySelectorAll('.balloon')];
  return {n:bs.length, texts:bs.map(b=>b.textContent.trim()).slice(0,8), tgt:(window.__lessonGame||{}).target||null,
    classes:bs.slice(0,3).map(b=>b.className), game:(window.__lessonGame||{}).kind||null};
});
console.log('A',JSON.stringify(a));
// click target balloons 3 rounds
let rounds=0;
for(let r=0;r<3;r++){
  const ok=await page.evaluate(()=>{const t=(window.__lessonGame||{}).target; const bs=[...document.querySelectorAll('.balloon')]; const b=bs.find(x=>x.textContent.trim()===t && !x.classList.contains('is-done')); if(b){b.click();return true;} return false;});
  if(ok)rounds++; await sleep(1200);
}
const b2=await page.evaluate(()=>{const bs=[...document.querySelectorAll('.balloon')]; return {n:bs.length, game:(window.__lessonGame||{}).kind||null, done:bs.filter(x=>x.classList.contains('is-done')).length, body:(document.querySelector('.step-card')||{}).textContent?.slice(0,80)};});
console.log('B',rounds,JSON.stringify(b2));
await page.screenshot({path:'test-artifacts/step4-after-balloons.png'});
await br.close(); srv.kill();
