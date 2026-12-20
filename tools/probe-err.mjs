import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','8924'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const b=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],protocolTimeout:60000});
const p=await b.newPage();
p.on('pageerror',e=>console.log('PAGEERROR '+String(e.message).slice(0,300)));
await p.goto('http://127.0.0.1:8924/tracedemo.html?letter='+encodeURIComponent('س'),{waitUntil:'domcontentloaded'});
await sleep(2500);
console.log(JSON.stringify(await p.evaluate(()=>{
  const S=window.__STROKES||{}; const raw=S[String.fromCharCode(0x633)]||[];
  const merged = window.GuidedData? window.GuidedData.mergeStrokes(raw,0):null;
  return { raw: raw.length, merged: merged? merged.length : null, count: window.__g? window.__g.__count():null,
           lens: merged? merged.map(m=>m.dot?'dot':m.pts.length):null };
})));
await b.close(); srv.kill();
