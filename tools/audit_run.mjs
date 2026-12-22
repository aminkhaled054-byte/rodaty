import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BOOKS=(process.argv[2]||'').split(',').filter(Boolean);
const PORT=String(10100+Math.floor(Math.random()*40));
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:1100,height:900});
for (const bk of BOOKS){
  await p.goto(`http://127.0.0.1:${PORT}/audit.html?book=${encodeURIComponent(bk)}&wait=25&bwait=900`,{waitUntil:'domcontentloaded'});
  const t0=Date.now();
  for (let i=0;i<150;i++){ await sleep(1000);
    if (await p.evaluate(()=>document.getElementById('state').textContent)==='جاهز') break;
    if (Date.now()-t0>100000) break; }
  const res=await p.evaluate(()=>window.__AUDIT_RESULT||null);
  fs.writeFileSync(`/tmp/audit-book-${bk}.json`, JSON.stringify(res));
  console.log(bk, res?JSON.stringify(res.summary):'NULL', 'secs='+Math.round((Date.now()-t0)/1000));
}
await br.close(); srv.kill();
