import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9059, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:665,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
// على خطوة ١ (المايك) — دوس المايك مرة واحدة بجواب غلط
const before=await page.evaluate(()=>{const s=document.querySelector('.mic-said, [data-said]'); const b=[...document.querySelectorAll('button')].find(x=>/قلتها/.test(x.textContent)); return {saidBtn: b?{vis:b.offsetParent!==null, txt:b.textContent.trim()}:'none'};});
console.log('before', JSON.stringify(before));
await page.evaluate(()=>{ window.__srSay='زززز'; const m=document.querySelector('.mic-round'); if(m) m.click(); });
for (const ms of [1500,3000,5000,8000,11000,13000]) {
  await sleep(ms===1500?1500:(ms-1500));
}
await br.close(); srv.kill();
