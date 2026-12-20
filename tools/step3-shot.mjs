import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8967, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3200);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(900);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(3000);
for (let i=0;i<2;i++){
  await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي|كمّل/.test((x.textContent||'').trim())&&x.offsetParent); if(b)b.click();});
  await sleep(2600);
}
const m=await page.evaluate(()=>{
  const cv=document.querySelector('.tp-canvas')||document.querySelector('.gt-canvas');
  const card=cv?cv.closest('.step-card, .gt-card, .tp-wrap'):null;
  const mode=document.querySelector('.write-mode');
  const next=[...document.querySelectorAll('button')].find(b=>/التالي/.test(b.textContent||'')&&b.offsetParent);
  const r=cv?cv.getBoundingClientRect():null, cr=card?card.getBoundingClientRect():null, nr=next?next.getBoundingClientRect():null;
  return {dot:(document.querySelector('.step-dot.is-on')||{}).dataset?.step||null,
    cv:r?[Math.round(r.width),Math.round(r.height)]:null, card:cr?[Math.round(cr.width),Math.round(cr.height)]:null,
    modeBtn: mode?{box:[Math.round(mode.getBoundingClientRect().width),Math.round(mode.getBoundingClientRect().height)],bottom:Math.round(mode.getBoundingClientRect().bottom),vis:getComputedStyle(mode).display!=='none'}:null,
    nextTop: nr?Math.round(nr.top):null};
});
console.log('STEP3 '+JSON.stringify(m));
await page.screenshot({path:'test-artifacts/alef-step3.png'});
await browser.close(); srv.kill();
