/* يمشي درس التمهيدي لآخره باستخدام ?qa=1 (مسار إكمال التتبع) ويقيس كل خطوة. */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9193, B='http://127.0.0.1:'+PORT;
const route=process.argv[2]||'#/dars/pre-letters/0';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true});
const errs=[]; page.on('pageerror',e=>errs.push(e.message.slice(0,90)));
try{await page.goto(B+'/index.html?qa=1&t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(2500);
try{await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});}catch(e){}
await sleep(1300);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{Students.skipAsk&&Students.skipAsk()}catch(e){}});
await page.evaluate(r=>{try{App.go(r)}catch(e){location.hash=r}}, route); await sleep(2400);
const steps=[];
for(let i=0;i<7;i++){
  const st=await page.evaluate(()=>{
    const vis=[...document.querySelectorAll('.step-card')].filter(c=>c.offsetParent!==null);
    const c=vis[0];
    const host=c?c.querySelector('.ge-host'):null;
    const clickables=host?[...host.querySelectorAll('button,[role=button],.opt,.o')].filter(x=>x.offsetParent!==null).length:0;
    return {h:(c&&c.querySelector('.step-h')?c.querySelector('.step-h').textContent:'')||'?',
      host:!!host, clickables, gt: !!(window.__gt&&window.__gt.ready),
      nextDis: (()=>{const b=[...document.querySelectorAll('.steps-next,button')].find(x=>/التالي/.test((x.textContent||'').trim())); return b? (b.getAttribute('aria-disabled')||b.disabled||'ok') : 'no-btn';})()};
  });
  steps.push(st);
  /* جرّب التالي الأول، وبعدها مسار الـQA */
  const adv=await page.evaluate(()=>{const b=[...document.querySelectorAll('.steps-next,button')].find(x=>/التالي/.test((x.textContent||'').trim())&&x.offsetParent); if(b && !b.disabled){b.click(); return 'next';} if(window.__gt&&window.__gt.ready){window.__gt.complete(); return 'qa';} return 'stuck';});
  await sleep(1800);
  if(adv==='stuck') break;
}
console.log(JSON.stringify({route, steps, errs:errs.slice(0,3)}, null, 1));
await br.close(); srv.kill();
