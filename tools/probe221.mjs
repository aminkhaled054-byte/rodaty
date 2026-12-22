import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10353';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1300);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(2800);
await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide, .step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
await sleep(9000);
for (let i=0;i<2;i++){ await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); await sleep(2000); }
const r=await p.evaluate(()=>{const c=[...document.querySelectorAll('.steps-body > .step-card')].filter(x=>x.offsetParent&&x.getBoundingClientRect().height>10)[0];
  return {cls:c?.className, html:c?c.innerHTML.replace(/\s+/g,' ').slice(0,700):null,
    interactive:[...c.querySelectorAll('canvas,svg,button,[class*=trace],[class*=pad]')].map(e=>e.tagName+'.'+String(e.className.baseVal||e.className).slice(0,30)).slice(0,12)};});
console.log(JSON.stringify(r));
await br.close(); srv.kill();
