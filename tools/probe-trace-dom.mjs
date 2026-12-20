import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8943, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3500);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(900);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0');}catch(e){location.hash='#/dars/pre-letters/0';}});
for(let w=0;w<14;w++){const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(500);}
await sleep(1000);
await page.evaluate(()=>{const w=document.querySelector('.steps'); if(w&&w.__show)w.__show(2);}); await sleep(1200);
const out = await page.evaluate(()=>{
  const g=document.querySelector('.gt-wrap'); const card=g?g.parentElement:null;
  const kids=[]; const walk=(el,d)=>{ if(d>3)return; [...el.children].forEach(c=>{const r=c.getBoundingClientRect(); if(r.height>0) kids.push({d, cls:(c.className||'').toString().slice(0,40), txt:(c.textContent||'').trim().slice(0,22), t:Math.round(r.top), b:Math.round(r.bottom), h:Math.round(r.height), of:getComputedStyle(c).overflow}); walk(c,d+1);}); };
  if(card) walk(card,0);
  return {wrapTop: g?Math.round(g.getBoundingClientRect().top):null, wrapBottom:g?Math.round(g.getBoundingClientRect().bottom):null, cardCls: card?card.className:null, kids: kids.slice(0,18)};
});
console.log(JSON.stringify(out,null,1));
await browser.close(); srv.kill();
