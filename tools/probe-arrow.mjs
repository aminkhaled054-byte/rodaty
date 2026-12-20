import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8933, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const b=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const p=await b.newPage(); await p.setViewport({width:360,height:745,deviceScaleFactor:1});
await p.goto(B+'/tracedemo.html?letter='+encodeURIComponent('أ')+'&t='+Date.now(),{waitUntil:'domcontentloaded'});
await p.waitForFunction('!!window.__g && !!window.__g.__state',{timeout:15000}); await sleep(400);
for (const k of [0,1]) {
  const d = await p.evaluate(kk=>{const pts=window.__g.__pts(kk);return {n:pts.length, p0:pts[0], p2:pts[2], last:pts[pts.length-1]};}, k);
  console.log('stroke '+k, JSON.stringify(d));
}
console.log('state', JSON.stringify(await p.evaluate(()=>window.__g.__state())));
await b.close(); srv.kill();
