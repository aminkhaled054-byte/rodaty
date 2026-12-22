import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10337';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1400);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/29';}); await sleep(3000);
// اسمع ثم استنى الحارس ٨ ثواني
await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide, .step-card .btn.teal')].find(b=>b.getBoundingClientRect().height>10); if(g) g.click();});
await sleep(9000);
for (let i=0;i<4;i++){
  const vis=await p.evaluate(()=>{const c=document.querySelector('.step-pos'); return !!(c && c.offsetParent && c.getBoundingClientRect().height>20);});
  if(vis) break;
  await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();});
  await sleep(1700);
}
const r=await p.evaluate(()=>({stepPosVisible:!!document.querySelector('.step-pos')?.offsetParent,
  wchip:document.querySelectorAll('.wchip').length, blkW:document.querySelectorAll('.blk-words').length,
  titles:[...document.querySelectorAll('.blk-words h3')].map(e=>e.textContent.trim()),
  cardTxt:(document.querySelector('.step-pos')||{}).innerText?.replace(/\s+/g,' ').slice(0,200),
  headTxt:(document.querySelector('.dars-head')||{}).innerText?.replace(/\s+/g,' ').slice(0,60)}));
console.log(JSON.stringify(r));
await p.screenshot({path:'/tmp/step4-alef-390.png'});
await br.close(); srv.kill();
