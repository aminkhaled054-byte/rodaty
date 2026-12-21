import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9267, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--use-gl=swiftshader']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
const errs=[]; page.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await page.goto(B+'/game-balloons.html',{waitUntil:'domcontentloaded'}); await sleep(3000);
console.log('ERRS '+JSON.stringify(errs));
console.log('STATE '+JSON.stringify(await page.evaluate(()=>({
  canvas: !!document.querySelector('canvas'),
  canvasSize: (function(){var c=document.querySelector('canvas'); return c?[c.width,c.height,c.getBoundingClientRect().width,c.getBoundingClientRect().height]:null;})(),
  buttons: [...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>(b.textContent||'').trim().slice(0,20)),
  startOverlay: !!document.getElementById('start') || !!document.querySelector('.overlay, .gate, .start'),
  bodyText: (document.body.innerText||'').slice(0,160)
}))));
await page.screenshot({path:'/downloads/tour/balloons.png'});
await br.close(); srv.kill();
