import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9327, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:695,deviceScaleFactor:1});
await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await sleep(4200);
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b) b.click(); });
await sleep(2400);
await page.evaluate(()=>{ try{App.go('#/dars/pre-letters/0');}catch(e){} });
await sleep(3000);
const api = await page.evaluate(()=>{ const w=document.querySelector('.steps'); return w? Object.keys(w).filter(k=>k.indexOf('__')===0) : null; });
console.log('STEPAPI '+JSON.stringify(api));
const r = await page.evaluate(()=>{
  const w=document.querySelector('.steps');
  const n=w&&w.__len?w.__len():4;
  try { if(w&&w.__finish) w.__finish(); } catch(e){ return 'ERR '+e.message; }
  return 'called __finish()';
});
await sleep(3500);
const after = await page.evaluate(()=>({hash:location.hash, text:(document.body.innerText||'').replace(/\n+/g,' | ').slice(0,180)}));
console.log('DONEPROVE '+JSON.stringify({r,after}).slice(0,400));
await page.screenshot({path:'/downloads/tour/doneprove.png'});
await br.close(); srv.kill();
