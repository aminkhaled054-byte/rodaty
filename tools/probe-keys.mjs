import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','8923'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const b=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],protocolTimeout:60000});
const p=await b.newPage();
for (const ch of ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩']) {
  await p.goto('http://127.0.0.1:8923/tracedemo.html?letter='+encodeURIComponent(ch)+'&t='+Date.now(),{waitUntil:'domcontentloaded'});
  await p.waitForFunction('!!window.__g',{timeout:15000}); await sleep(350);
  const out = await p.evaluate((c)=>{
    const S=window.__STROKES||{}; const keys=Object.keys(S);
    const hit = keys.filter(k=>k===c);
    const st = hit.length? S[hit[0]] : null;
    return { ch:c, key: (window.__keyOf?window.__keyOf(c):null), resolved: hit, n: st?st.length:null, first: st&&st[0]? st[0].slice(0,3):null, demo: window.__g.__demo() };
  }, ch);
  console.log(JSON.stringify(out));
}
await b.close(); srv.kill();
