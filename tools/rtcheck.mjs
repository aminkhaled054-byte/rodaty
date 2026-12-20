import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9191, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage();
const errs=[]; page.on('pageerror',e=>errs.push(e.message.slice(0,160))); await page.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true});
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(4000);
const r=await page.evaluate(()=>{
  const L=window.PRE_LESSONS_LETTERS||[];
  return {len:L.length, first3:L.slice(0,3).map(x=>({id:x&&x.id,letter:x&&x.letter,title:x&&x.title})),
    src:[...document.querySelectorAll('script[src*=pre]')].map(s=>s.getAttribute('src'))};
});
r.errs=errs.slice(0,4);
r.arr = await page.evaluate(()=>(window.PRE_LESSONS_LETTERS||[]).map(x=>x&&(x.letter+'|'+x.title)));
r.typeofPre = await page.evaluate(()=>{try{return typeof PRE_LESSONS_LETTERS}catch(e){return 'ERR:'+e.message.slice(0,60)}});
r.winLen = await page.evaluate(()=>(window.PRE_LESSONS_LETTERS||[]).length);
console.log(JSON.stringify(r,null,1));
await br.close(); srv.kill();
