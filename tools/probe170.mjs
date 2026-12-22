import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10030';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,100)));
await bootGuest(p,BASE); await sleep(1500);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(4000);
const steps=await p.evaluate(()=>{
  const w=window.__lessonSteps; const n=w?w.__count():0;
  const cards=[...document.querySelectorAll('.step-card')];
  return {count:n, cards:cards.map((c,i)=>({i:i+1, h:(c.querySelector('.step-h')||{}).textContent||'', cls:c.className, btns:[...c.querySelectorAll('button')].map(b=>b.textContent.trim().slice(0,22)).slice(0,6)}))};
});
console.log('STEPS', JSON.stringify(steps));
await br.close(); srv.kill();
