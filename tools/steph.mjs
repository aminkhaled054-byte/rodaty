import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9317, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:695});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await sleep(3500);
for (const route of ['#/dars/pre-letters/0','#/dars/kg1-ar-letters/0']) {
  await page.evaluate(r=>{ try{App.go(r);}catch(e){location.hash=r;} }, route);
  await sleep(2600);
  const r = await page.evaluate(()=>({
    heads: [...document.querySelectorAll('.step-h')].map(e=>(e.textContent||'').trim()),
    stepsText: [...document.querySelectorAll('.steps-n,.step-count,.steps-c')].map(e=>(e.textContent||'').trim()).slice(0,4),
    anyZero: [...document.querySelectorAll('*')].filter(e=>e.children.length===0 && /٠/.test(e.textContent||'')).map(e=>(e.textContent||'').trim().slice(0,30)).slice(0,6)
  }));
  console.log('STEPS '+route+' '+JSON.stringify(r).slice(0,400));
}
await page.screenshot({path:'/downloads/tour/steps-probe.png'});
await br.close(); srv.kill();
