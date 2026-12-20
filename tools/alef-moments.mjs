import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8931, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const b=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],protocolTimeout:60000});
for (const vp of [{w:360,h:745,tag:'360x745'},{w:680,h:680,tag:'680x680'}]) {
  const p=await b.newPage(); await p.setViewport({width:vp.w,height:vp.h,deviceScaleFactor:2});
  await p.goto(B+'/tracedemo.html?letter='+encodeURIComponent('أ')+'&t='+Date.now(),{waitUntil:'domcontentloaded'});
  await p.waitForFunction('!!window.__g && !!window.__g.__state',{timeout:15000}); await sleep(500);
  const n = await p.evaluate(()=>window.__g.__count());
  await p.screenshot({path:`test-artifacts/alef-${vp.tag}-f0-start.png`});
  console.log(`== ${vp.tag} strokes=${n}`);
  for (let k=0;k<n;k++){
    const pts = await p.evaluate(kk=>window.__g.__pts(kk), k);
    const mark = await p.evaluate(kk=>!!(window.__g.__mark&&window.__g.__mark(kk)), k);
    if (mark || pts.length===1) { const m=pts[Math.floor(pts.length/2)]; await p.mouse.move(m[0],m[1]); await p.mouse.down(); await p.mouse.up(); }
    else { await p.mouse.move(pts[0][0],pts[0][1]); await p.mouse.down(); await sleep(60);
      for (const q of pts){ await p.mouse.move(q[0],q[1]); await sleep(6); } await p.mouse.up(); }
    await sleep(450);
    const st = await p.evaluate(()=>window.__g.__state());
    const box = await p.evaluate(()=>{const c=document.querySelector('canvas');const r=c.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height)};});
    console.log(`   f${k+1}: ${JSON.stringify({si:st.si,progress:st.progress,won:st.won,canvas:box})}`);
    await p.screenshot({path:`test-artifacts/alef-${vp.tag}-f${k+1}.png`});
  }
  await p.close();
}
await b.close(); srv.kill();
