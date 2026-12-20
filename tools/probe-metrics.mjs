import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8934, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const b=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for (const vp of [{w:360,h:745},{w:360,h:640},{w:360,h:560},{w:320,h:640},{w:412,h:915},{w:680,h:680}]) {
  const p=await b.newPage(); await p.setViewport({width:vp.w,height:vp.h,deviceScaleFactor:1});
  await p.goto(B+'/tracedemo.html?letter='+encodeURIComponent('أ')+'&t='+Date.now(),{waitUntil:'domcontentloaded'});
  await p.waitForFunction('!!window.__g && !!window.__g.__state',{timeout:15000}); await sleep(350);
  const m = await p.evaluate(()=>{ const c=document.querySelector('canvas'); const r=c.getBoundingClientRect();
    const pts=window.__g.__pts(0); const a=pts[0], b2=pts[pts.length-1];
    const L=Math.hypot(b2[0]-a[0], b2[1]-a[1]);
    return {canvas:[Math.round(r.width),Math.round(r.height)], stroke1px:Math.round(L*10)/10, unit:Math.round(L/60*1000)/1000}; });
  console.log(vp.w+'x'+vp.h, JSON.stringify(m));
  await p.close();
}
await b.close(); srv.kill();
