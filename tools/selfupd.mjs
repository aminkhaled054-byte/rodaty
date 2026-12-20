import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9149, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
async function run(label, handler){
  const page=await br.newPage(); await page.setViewport({width:360,height:745});
  let nav=0; const logs=[];
  page.on('framenavigated',f=>{ if(f===page.mainFrame()) nav++; });
  page.on('console',m=>{const t=m.text(); if(/APP_VER|selfupd/.test(t)) logs.push(t);});
  if (handler) await page.setRequestInterception(true);
  page.on('request',async(req)=>{
    if(!handler){ req.continue(); return; }
    if(/version\.json/.test(req.url())){ const r=handler(); if(r===null){ req.abort(); return; } req.respond({status:200,contentType:'application/json',body:JSON.stringify(r)}); return; }
    req.continue();
  });
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
  await sleep(6000);
  const st=await page.evaluate(()=>({ver:window.APP_VER||null, su:typeof window.__selfUpdate, fs:window.__suDbg||null, flag:Object.keys(sessionStorage).filter(k=>k.indexOf('hamza.selfupd')===0).map(k=>k+'='+sessionStorage.getItem(k))}));
  console.log(label, JSON.stringify({nav, ver:st.ver, hasSelfUpdate:st.su, fetchState:st.fs, flags:st.flag, logs}));
  await page.close();
}
await run('A: نسخة السيرفر مختلفة', ()=>({ver:'hamza-v999', built:'x'}));
await run('B: version.json مش موجود', ()=>null);
await run('C: نفس النسخة', ()=>({ver:'hamza-v533'}));
await br.close(); srv.kill();
