import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9319, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:695,deviceScaleFactor:1});
await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); localStorage.setItem('hamza.student.asked','1'); }catch(e){} });
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await sleep(4000);
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b) b.click(); });
await sleep(2500);
await page.evaluate(()=>{ try{App.go('#/dars/pre-letters/1');}catch(e){location.hash='#/dars/pre-letters/1';} });
await sleep(2500);
const d = await page.evaluate(()=>({
  hash: location.hash,
  text: (document.body.innerText||'').replace(/\n+/g,' | ').slice(0,300),
  buttons: [...document.querySelectorAll('button')].map(b=>(b.textContent||'').trim().slice(0,24)).filter(Boolean).slice(0,8),
  cls: [...document.querySelectorAll('[class*=ts-]')].map(e=>e.className).slice(0,8)
}));
console.log('TPROBE '+JSON.stringify(d).slice(0,600));
await page.screenshot({path:'/downloads/tour/test-probe.png'});
await br.close(); srv.kill();
