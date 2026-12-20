import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9111, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
async function probe(hash){
  await page.evaluate((h)=>{try{App.go(h)}catch(e){location.hash=h}}, hash); await sleep(2600);
  await page.evaluate(()=>{
    window.__calls=[];
    const wrap=document.querySelector('.steps');
    if(wrap){ const orig=wrap.__complete; if(orig&&!wrap.__patched){ wrap.__complete=function(){ window.__calls.push(Array.from(arguments).join(',')); return orig.apply(wrap,arguments); }; wrap.__patched=1; } }
    // سجّل أي نداء لـ__complete على أي عنصر .steps جديد
    document.querySelectorAll('.steps').forEach(w=>{ if(w.__complete&&!w.__patched){ const o=w.__complete; w.__complete=function(){ window.__calls.push(Array.from(arguments).join(',')); return o.apply(w,arguments); }; w.__patched=1; } });
  });
  const before=await page.evaluate(()=>{
    const vis=e=>!!e&&e.offsetParent!==null;
    const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
    const btns=card?[...card.querySelectorAll('button')].filter(vis).map(b=>b.textContent.trim().slice(0,14)):[];
    const next=document.querySelector('.steps-foot .steps-next');
    return {card:card?(card.textContent||'').replace(/\s+/g,' ').trim().slice(0,45):'none', btns, nextDisabled:next?!!next.disabled:null};
  });
  // دوس أول زرار في الكارت
  await page.evaluate(()=>{const vis=e=>!!e&&e.offsetParent!==null; const card=[...document.querySelectorAll('.step-card')].filter(vis)[0]; if(card){const b=[...card.querySelectorAll('button')].filter(vis)[0]; if(b)b.click();}});
  await sleep(10000);
  const after=await page.evaluate(()=>{
    const next=document.querySelector('.steps-foot .steps-next');
    const vis=e=>!!e&&e.offsetParent!==null;
    const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
    return {nextDisabled:next?!!next.disabled:null, calls:window.__calls||[], cardNow:card?(card.textContent||'').replace(/\s+/g,' ').trim().slice(0,45):'none',
      hasAudio: !!document.querySelector('audio'), voice: !!window.Voice};
  });
  console.log(hash, JSON.stringify({before, after}));
}
await probe('#/dars/pre-letters/0');
await probe('#/dars/pre-numbers/0');
await probe('#/dars/pre-numbers/2');
await br.close(); srv.kill();
