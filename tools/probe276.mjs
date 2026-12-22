import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10487';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
let diag=[];
p.on('console',m=>{const t=m.text(); if(t.includes('lockdiag')) diag.push(t);});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(4200);
const nx=async()=>{await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent&&!b.disabled); const n=bs.find(b=>/التالي|خلّص|كمّل/.test(b.textContent)); if(n) n.click();}); await sleep(2200);};
await nx(); await nx();
/* نرسم كتير على أي كانفس موجود (لمس + ماوس) عشان نشوف هل العدّادات بتتجنن */
const cv=await p.evaluate(()=>{const c=document.querySelector('.gt-canvas')||document.querySelector('.tp-canvas')||document.querySelector('canvas'); if(!c) return null; const q=c.getBoundingClientRect(); return {x:q.left,y:q.top,w:q.width,h:q.height,cls:c.className};});
console.log('CV '+JSON.stringify(cv));
if(cv){ await p.mouse.move(cv.x+15,cv.y+15); await p.mouse.down(); let f=false;
  for(let yy=cv.y+15; yy<cv.y+cv.h-15; yy+=14){ await p.mouse.move(f?cv.x+15:cv.x+cv.w-15, yy, {steps:5}); f=!f; }
  await p.mouse.up(); }
await sleep(6000);
const t0=Date.now(); const alive=await p.evaluate(()=>document.title).catch(()=>'ERR'); const ms=Date.now()-t0;
console.log('ALIVE '+alive+' respMs='+ms);
console.log('DIAG_LAST '+(diag.slice(-3).join(' || ')||'none'));
console.log('STATE '+await p.evaluate(()=>JSON.stringify({head:[...document.querySelectorAll('.step-card')].filter(x=>x.getBoundingClientRect().height>20).map(x=>(x.querySelector('.step-h')||{}).textContent)[0], prog:(document.querySelector('.gt-canvas')||{}).getAttribute&&(document.querySelector('.gt-canvas')||{getAttribute:()=>null}).getAttribute('data-progress')})));
await br.close(); srv.kill(); process.exit(0);
