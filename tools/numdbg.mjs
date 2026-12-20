import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9095, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/number/3')}catch(e){location.hash='#/number/3'}}); await sleep(2800);
const info=await page.evaluate(()=>{
  const dots=[...document.querySelectorAll('.step-dot, .steps-dots > *, [data-step]')].map(d=>({cls:d.className, ds:d.getAttribute('data-step'), tag:d.tagName, txt:(d.textContent||'').trim().slice(0,8)}));
  const cards=[...document.querySelectorAll('.step-card')].map(c=>{
    const b=c.getBoundingClientRect();
    return {cls:c.className, h:Math.round(b.height), top:Math.round(b.top), kids:c.children.length, first:(c.textContent||'').replace(/\s+/g,' ').trim().slice(0,40)};
  });
  const opts=[...document.querySelectorAll('.opts')].map(o=>{const cs=getComputedStyle(o); const b=o.getBoundingClientRect(); return {disp:cs.display, h:Math.round(b.height), cls:o.className};});
  const cr=[...document.querySelectorAll('.count-row')].map(o=>{const cs=getComputedStyle(o); const b=o.getBoundingClientRect(); return {disp:cs.display, h:Math.round(b.height), n:o.children.length};});
  return {dots, cards, opts, cr, bodyCls:document.body.className, page:(document.querySelector('.letter-page, .dars')||{}).className};
});
console.log(JSON.stringify(info,null,1).slice(0,2500));
await br.close(); srv.kill();
