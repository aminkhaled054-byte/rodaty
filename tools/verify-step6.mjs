import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9333, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:791});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3600);
// للخطوة ٦ مباشرة عبر __show (لقياس محتوى الخطوة نفسها)
await page.evaluate(async()=>{const w=document.querySelector('.steps'); w.__show(5); await new Promise(z=>setTimeout(z,1200));});
console.log('step6', JSON.stringify(await page.evaluate(()=>{
  const card=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent);
  const nx=document.querySelector('.steps-next');
  return {head:(card.querySelector('.step-h')||{}).textContent, next:nx?!nx.disabled:null,
    opts:[...card.querySelectorAll('button, [data-tap], .fl-card, .fl-cards > *')].map(e=>e.textContent.trim().slice(0,12)).slice(0,6)};
})));
// دوس أول اختيار
const clicked=await page.evaluate(()=>{const card=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent); const o=card.querySelector('.fl-cards > *, [data-tap], .fl-card'); if(o){o.click(); return o.textContent.trim().slice(0,12);} return null;});
await sleep(1500);
console.log('after choice', clicked, JSON.stringify(await page.evaluate(()=>{const nx=document.querySelector('.steps-next'); return {next:nx?!nx.disabled:null, cls:nx?nx.className:null};})));
await page.screenshot({path:'/downloads/v1020-step6.png'});
// التمهيدي
await page.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await sleep(3600);
console.log('PRE', JSON.stringify(await page.evaluate(()=>({hash:location.hash, cards:document.querySelectorAll('.step-card').length,
  heads:[...document.querySelectorAll('.step-card')].map(c=>(c.querySelector('.step-h')||{}).textContent),
  book:!!document.querySelector('[data-book-page]'), five:!!window.__preFiveSteps}))));
await br.close(); srv.kill();
