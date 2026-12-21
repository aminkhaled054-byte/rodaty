import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9324, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:695,deviceScaleFactor:1});
await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await sleep(4200);
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b) b.click(); });
await sleep(2500);
const r = await page.evaluate(()=>{
  return [...document.querySelectorAll('#tabs a')].map(a=>{
    const lab=a.querySelector('.t-label');
    const ar=a.getBoundingClientRect(), lr=lab?lab.getBoundingClientRect():null;
    return { t:(lab?lab.textContent:'').trim(), tabW:Math.round(ar.width), textW: lr?Math.round(lr.width):null, fits: lr? (lr.width <= ar.width - 2) : null, clipped: lr? (lab.scrollWidth > Math.ceil(lr.width)) : null };
  });
});
console.log('TABFIT '+JSON.stringify(r));
await page.screenshot({path:'/downloads/tour/tabs-7b.png'});
await br.close(); srv.kill();
