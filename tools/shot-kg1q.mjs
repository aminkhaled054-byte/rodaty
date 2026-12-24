import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9409, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
page.on('framenavigated',f=>{ if(f===page.mainFrame()) console.log('nav ->',f.url().slice(-40)); });
await page.goto(B+'/index.html?t='+Date.now()+'#/dars/kg1-quran/0',{waitUntil:'domcontentloaded'});
await sleep(6000);
try{
  const t=await page.evaluate(()=>({hash:location.hash, txt:(document.querySelector('#app')||document.body).innerText.replace(/\s+/g,' ').slice(0,220),
    steps:(document.querySelector('.steps')&&document.querySelector('.steps').__count)?document.querySelector('.steps').__count():0}));
  console.log(JSON.stringify(t));
}catch(e){ console.log('EVAL_FAIL', e.message.slice(0,60)); }
await page.screenshot({path:'/downloads/kg1-quran-0.png'});
await br.close(); srv.kill();
