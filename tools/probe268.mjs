import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10471';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(4200);
const dump=()=>p.evaluate(()=>({
  steps:[...document.querySelectorAll('.step-card')].map(c=>({h:(c.querySelector('.step-h')||{}).textContent, vis:Math.round(c.getBoundingClientRect().height), cls:c.className.slice(0,40)})),
  foot:[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].map(b=>({t:b.textContent.trim().slice(0,14), d:b.disabled, lock:b.classList.contains('is-locked'), vis:Math.round(b.getBoundingClientRect().height)}))
}));
console.log('START '+JSON.stringify(await dump()));
for(let i=0;i<3;i++){
  const s=await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height>6&&!b.disabled); const n=bs.find(b=>/التالي|خلّص|كمّل/.test(b.textContent))||null; if(!n) return null; const q=n.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2,t:n.textContent.trim()};});
  console.log('CLICK'+(i+1)+' '+JSON.stringify(s));
  if(!s) break; await p.mouse.click(s.x,s.y); await sleep(3000);
  console.log('AFTER'+(i+1)+' '+JSON.stringify(await dump()));
}
await p.screenshot({path:'/tmp/g390b.png'});
await br.close(); srv.kill(); process.exit(0);
