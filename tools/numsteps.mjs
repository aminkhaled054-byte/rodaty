import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9109, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}}); await sleep(2800);
for (let step=1; step<=6; step++){
  const st=await page.evaluate(()=>{
    const vis=e=>!!e&&e.offsetParent!==null;
    const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
    const cv=document.querySelector('.tp-canvas');
    const next=document.querySelector('.steps-foot .steps-next');
    const lock=document.querySelector('.steps-lock');
    return {card:card?(card.textContent||'').replace(/\s+/g,' ').trim().slice(0,40):'none',
      canvas:cv?{w:Math.round(cv.getBoundingClientRect().width),h:Math.round(cv.getBoundingClientRect().height),bitW:cv.width}:null,
      nextDisabled:next?!!next.disabled:null, lock:lock?lock.textContent.trim().slice(0,40):''};
  });
  console.log('step'+step, JSON.stringify(st));
  // دوس أي زرار أساسي في الكارت (اسمع/قلتها/التالي)
  await page.evaluate(()=>{
    const vis=e=>!!e&&e.offsetParent!==null;
    const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
    if(!card) return;
    const b=[...card.querySelectorAll('button')].filter(vis).find(x=>/اسمع|قلتها|كمّل|يلا/.test(x.textContent));
    if(b) b.click();
  });
  await sleep(900);
  await page.evaluate(()=>{const b=document.querySelector('.steps-foot .steps-next'); if(b&&!b.disabled)b.click();});
  await sleep(1400);
}
await br.close(); srv.kill();
