import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9312, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:695,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
for (let ms=0; ms<16; ms++) {
  await sleep(400);
  const st = await page.evaluate(()=>({
    panel: !!document.getElementById('kid-entry'),
    inputs: [...document.querySelectorAll('#kid-entry input')].map(i=>i.placeholder),
    anyInputs: [...document.querySelectorAll('input')].filter(i=>i.offsetParent).map(i=>i.placeholder||i.type),
    hash: location.hash,
    guest: (function(){try{return localStorage.getItem('rodaty.srv.guest');}catch(e){return null;}})(),
    kid: (function(){try{return localStorage.getItem('rodaty_kid');}catch(e){return null;}})(),
    btns: [...document.querySelectorAll('#kid-entry button')].map(b=>(b.textContent||'').trim().slice(0,14))
  }));
  console.log('T'+((ms+1)*400)+' '+JSON.stringify(st));
}
await br.close(); srv.kill();
