import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9415, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
for (const n of [1,2,3,112,113,114]) {
  await page.goto(B+'/index.html?t='+Date.now()+'#/sura/'+n,{waitUntil:'domcontentloaded'}); await sleep(5500);
  const d=await page.evaluate(()=>{const a=document.querySelector('#app');
    return {len:(a?a.innerText.length:0), txt:(a?a.innerText.replace(/\s+/g,' ').slice(0,70):''),
      skel:!!document.getElementById('boot-skel'), surahs:!!window.SURAHS};});
  console.log(n, JSON.stringify(d));
}
await br.close(); srv.kill();
