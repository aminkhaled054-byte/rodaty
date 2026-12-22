import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9944';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters';});
for(const ms of [400,900,1800,3200,5000]){
  await sleep(ms===400?400:ms-prev);
  var prev=ms;
  const t=await p.evaluate(()=>({n:document.querySelectorAll('.lesson-row,.dars-row,.lesson-item,li,button').length,txt:document.body.innerText.replace(/\n+/g,' | ').slice(0,160)}));
  console.log('T'+ms,JSON.stringify(t).slice(0,260));
  await p.screenshot({path:`/tmp/booklist-${ms}.png`});
}
await br.close(); srv.kill();
