import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9413, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
const logs=[];
page.on('console',m=>logs.push('['+m.type()+'] '+m.text().slice(0,160)));
page.on('pageerror',e=>logs.push('[pageerror] '+String(e.message).slice(0,200)));
await page.goto(B+'/index.html?t='+Date.now()+'#/sura/1',{waitUntil:'domcontentloaded'}); await sleep(7000);
const d=await page.evaluate(()=>{const app=document.querySelector('#app');
  return {htmlLen:(app?app.innerHTML.length:0), head:(app?app.innerHTML.slice(0,300):''), kids:app?app.children.length:0,
    hasSurahs:!!window.SURAHS, fatihaKeys:window.SURAHS?Object.keys(window.SURAHS['الفاتحة']||{}):null};});
console.log(JSON.stringify(d));
console.log(logs.slice(0,12).join('\n'));
await br.close(); srv.kill();
