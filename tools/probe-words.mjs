import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9417, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now()+'#/sura/112',{waitUntil:'domcontentloaded'}); await sleep(6000);
console.log('sura:', JSON.stringify(await page.evaluate(()=>({meta:(document.querySelector('.sh-meta')||{}).textContent,
  nums:[...document.querySelectorAll('.ay-n')].map(e=>e.textContent), first:(document.querySelector('.ay-t')||{}).textContent}))));
await page.goto(B+'/index.html?t='+Date.now()+'#/dars/kg1-quran/0',{waitUntil:'domcontentloaded'}); await sleep(6000);
console.log('lesson:', JSON.stringify(await page.evaluate(()=>{
  const t=[...document.querySelectorAll('.step-node')].map(n=>(n.textContent||'').replace(/\s+/g,' ').trim().slice(0,80));
  return {n:t.length, steps:t.slice(0,3)};})));
await br.close(); srv.kill();
