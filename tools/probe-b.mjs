import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','8921'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const b=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],protocolTimeout:60000});
const p=await b.newPage(); await p.setViewport({width:360,height:745,deviceScaleFactor:1});
await p.goto('http://127.0.0.1:8921/tracedemo.html?letter='+encodeURIComponent('ب')+'&t='+Date.now(),{waitUntil:'domcontentloaded'});
await p.waitForFunction('!!window.__g && !!window.__g.__state',{timeout:15000}); await sleep(600);
const info = await p.evaluate(()=>{
  const g=window.__g; const out={n:g.__count(), demo:g.__demo(), st:g.__state()};
  const s0=g.__pts(0); out.pts0=s0.length; out.first=s0[0]; out.last=s0[s0.length-1];
  const cv=document.querySelector('canvas');
  out.cv=cv?cv.getBoundingClientRect().toJSON():null;
  return out;
});
console.log('INFO '+JSON.stringify(info));
const pts = await p.evaluate(()=>window.__g.__pts(0));
await p.mouse.move(pts[0][0], pts[0][1]); await p.mouse.down(); await sleep(80);
console.log('AFTERDOWN '+JSON.stringify(await p.evaluate(()=>window.__g.__state())));
const el = await p.evaluate((x,y)=>{const e=document.elementFromPoint(x,y); return e? (e.className||e.tagName)+'' : 'none';}, pts[0][0], pts[0][1]);
console.log('ELEMENT '+el);
let si=0;
for (const q of pts) { await p.mouse.move(q[0], q[1]); await sleep(6); const st=await p.evaluate(()=>window.__g.__state()); si=st.si; if (si>0) break; }
await p.mouse.up(); await sleep(200);
const after = await p.evaluate(()=>window.__g.__state());
console.log('AFTER '+JSON.stringify(after));
await b.close(); srv.kill();
