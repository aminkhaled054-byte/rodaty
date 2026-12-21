import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9313, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:695,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
const res = await page.evaluate(()=>new Promise(done=>{
  const out=[]; let last=null; const t0=performance.now();
  const iv=setInterval(()=>{
    const now=document.getElementById('kid-entry')?1:0;
    if (now!==last){ out.push([Math.round(performance.now()-t0), now, location.hash]); last=now; }
    if (performance.now()-t0>7000){ clearInterval(iv); done(out); }
  },50);
}));
console.log('TRANS '+JSON.stringify(res));
await br.close(); srv.kill();
