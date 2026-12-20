import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8918, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const browser=await puppeteer.launch({executablePath:CHROME,protocolTimeout:120000,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4200);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1500);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(1200);}
await sleep(1500);
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0');}catch(e){location.hash='#/dars/pre-letters/0';}});
for(let w=0;w<14;w++){const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(600);}
await sleep(1600);
await page.evaluate(()=>{const w=document.querySelector('.steps'); if(w&&w.__show)w.__show(1);}); await sleep(1600);
const before=await page.evaluate(()=>{const nx=document.querySelector('.steps-foot .steps-next'); const r=nx?nx.getBoundingClientRect():null;
  const cs=nx?getComputedStyle(nx):null; const ft=nx?nx.closest('.steps-foot'):null; const fc=ft?getComputedStyle(ft):null;
  return {nextDisp:cs?cs.display:null,nextVis:cs?cs.visibility:null,nextOp:cs?cs.opacity:null,footDisp:fc?fc.display:null,footOp:fc?fc.opacity:null,footH:ft?Math.round(ft.getBoundingClientRect().height):null,
    next:!!nx, disabled:nx?nx.disabled:null, label:nx?(nx.textContent||'').trim():null, inView:r?r.bottom<=innerHeight+1:null, bottom:r?Math.round(r.bottom):null,
    stars:(window.App&&App.state&&App.state.stars)||0, lock:document.querySelector('.steps-lock')?(document.querySelector('.steps-lock').textContent||'').trim():null};});
console.log('BEFORE '+JSON.stringify(before));
await page.screenshot({path:'test-artifacts/mic-step-360x745.png'});
await page.evaluate(()=>{const nx=document.querySelector('.steps-foot .steps-next'); if(nx&&!nx.disabled)nx.click();}); await sleep(1400);
const after=await page.evaluate(()=>{const d=document.querySelector('.step-dot.is-on'); return {step:d?d.getAttribute('data-step'):null, stars:(window.App&&App.state&&App.state.stars)||0, praise:!!document.querySelector('.praise, .is-praise')};});
console.log('AFTER '+JSON.stringify(after));
await page.screenshot({path:'test-artifacts/mic-step-after-360x745.png'});
await browser.close(); srv.kill();
