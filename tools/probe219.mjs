import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10349';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1300);
for (const i of ['27','28','29','30']){
  await p.evaluate((x)=>{location.hash='#/dars/kg1-ar-letters/'+x;},i); await sleep(2200);
  const t=await p.evaluate(()=>{const c=document.querySelector('.step-card'); const d=document.querySelector('.screen'); return [d?d.className.slice(0,24):null, c?c.innerText.replace(/\s+/g,' ').slice(0,45):null];});
  console.log('idx',i,JSON.stringify(t));
}
await br.close(); srv.kill();
