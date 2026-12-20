import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8922, B=process.env.BASE||('http://127.0.0.1:'+PORT);
const LOCAL=!process.env.BASE;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let srv=null;
if (LOCAL){ srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200); }
const b=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],protocolTimeout:60000});
const p=await b.newPage(); await p.setViewport({width:360,height:745,deviceScaleFactor:2});
for (const ch of ['١','٢','٤','٥','٦','٨','٩','٠']) {
  await p.goto(B+'/tracedemo.html?letter='+encodeURIComponent(ch)+'&t='+Date.now(),{waitUntil:'domcontentloaded'});
  await p.waitForFunction('!!window.__g && !!window.__g.__state',{timeout:15000}); await sleep(500);
  const info = await p.evaluate(()=>{ const g=window.__g; const n=g.__count(); const o={n, demo:g.__demo(), strokes:[]};
    for (let k=0;k<n;k++){ const pts=g.__pts(k); const xs=pts.map(q=>q[0]), ys=pts.map(q=>q[1]);
      o.strokes.push({k, mark:!!(g.__mark&&g.__mark(k)), w:Math.round(Math.max.apply(null,xs)-Math.min.apply(null,xs)), h:Math.round(Math.max.apply(null,ys)-Math.min.apply(null,ys))}); }
    return o; });
  const code = ch.charCodeAt(0);
  console.log('== '+ch+' '+JSON.stringify(info));
  await p.screenshot({path:'test-artifacts/shater-'+code+'-start.png'});
  const pts = await p.evaluate(()=>window.__g.__pts(0));
  await p.mouse.move(pts[0][0], pts[0][1]); await p.mouse.down(); await sleep(70);
  const half = Math.max(2, Math.floor(pts.length*0.6));
  for (let i=0;i<half;i++){ await p.mouse.move(pts[i][0], pts[i][1]); await sleep(8); }
  await p.screenshot({path:'test-artifacts/shater-'+code+'-mid.png'});
  for (let i=half;i<pts.length;i++){ await p.mouse.move(pts[i][0], pts[i][1]); await sleep(6); }
  await p.mouse.up(); await sleep(300);
  const st = await p.evaluate(()=>window.__g.__state());
  console.log('   after: '+JSON.stringify(st));
  await p.screenshot({path:'test-artifacts/shater-'+code+'-done.png'});
}
await b.close(); if(srv) srv.kill();
