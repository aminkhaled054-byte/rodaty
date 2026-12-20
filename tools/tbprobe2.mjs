import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9165, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:1024,height:768,deviceScaleFactor:1,hasTouch:true});
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(2500);
const r=await page.evaluate(()=>{
  const b=document.querySelector('.b2-bubble'); if(!b) return {err:'no bubble', url:location.href, app: !!document.querySelector('#app')};
  const chain=[]; let e=b; for(let i=0;i<6&&e;i++){ const c=getComputedStyle(e); const r=e.getBoundingClientRect(); chain.push({tag:e.tagName+'.'+(e.className||'').toString().slice(0,30), y:Math.round(r.y), h:Math.round(r.height), w:Math.round(r.width), pos:c.position, ov:c.overflow}); e=e.parentElement; }
  return {chain};
});
console.log(JSON.stringify(r,null,1));
await br.close(); srv.kill();
