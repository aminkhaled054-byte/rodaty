import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10049';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,110)));
await bootGuest(p,BASE); await sleep(1400);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3000);
const idx=await p.evaluate(()=>[...document.querySelectorAll('.step-card')].findIndex(c=>/شوف الحرف في الكلمات/.test(c.textContent||'')));
await p.evaluate(i=>{ try{__lessonSteps.__show(i);}catch(e){} },idx); await sleep(1500);
const info=await p.evaluate(()=>{
  const card=document.querySelector('.step-pos'); const out=[];
  let e=card;
  while(e && e!==document.documentElement){ const cs=getComputedStyle(e);
    out.push({el:e.tagName+'.'+(e.className||'').split(' ').slice(0,2).join('.'), sh:e.scrollHeight, ch:e.clientHeight, oy:cs.overflowY, pos:cs.position}); e=e.parentElement; }
  return {out, cardBottom:Math.round(card.getBoundingClientRect().bottom)};
});
console.log(JSON.stringify(info,null,1));
await br.close(); srv.kill();
