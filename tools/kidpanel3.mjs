import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9314, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:695,deviceScaleFactor:1});
let navs=0; page.on('framenavigated',f=>{ if(f===page.mainFrame()) navs++; });
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
const t0=Date.now(); let last=null; const out=[];
while (Date.now()-t0 < 7000) {
  let now='ERR';
  try { now = await page.evaluate(()=>document.getElementById('kid-entry')?1:0); } catch(e){ now='ERR'; }
  if (now!==last){ out.push([Date.now()-t0, now, navs]); last=now; }
  await sleep(100);
}
console.log('TRANS '+JSON.stringify(out)+' navs='+navs);
await br.close(); srv.kill();
