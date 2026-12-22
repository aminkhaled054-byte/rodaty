import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10489';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:360,height:640,isMobile:true,hasTouch:true});
const diag=[]; p.on('console',m=>{const t=m.text(); if(t.includes('lockdiag')) diag.push(t);});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(4200);
const head=()=>p.evaluate(()=>[...document.querySelectorAll('.step-card')].filter(x=>x.getBoundingClientRect().height>20).map(x=>(x.querySelector('.step-h')||{}).textContent)[0]);
const nx=async()=>{const s=await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height>6); const n=bs.find(b=>/التالي|خلّص|كمّل/.test(b.textContent)); if(!n) return null; const q=n.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2,d:n.disabled,lock:n.classList.contains('is-locked')};}); if(!s) return null; await p.mouse.click(s.x,s.y); await sleep(2400); return s;};
await nx(); await nx(); console.log('H3 '+await head());
const cv=await p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); if(!c) return null; const q=c.getBoundingClientRect(); return {x:q.left,y:q.top,w:q.width,h:q.height};});
if(cv){ await p.mouse.move(cv.x+15,cv.y+15); await p.mouse.down(); let f=false;
  for(let yy=cv.y+15; yy<cv.y+cv.h-15; yy+=14){ await p.mouse.move(f?cv.x+15:cv.x+cv.w-15, yy, {steps:5}); f=!f; }
  await p.mouse.up(); await sleep(2200); }
console.log('PROG '+await p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); const n=document.querySelector('.steps-foot .steps-next'); return JSON.stringify({p:c.getAttribute('data-progress'),d:n.disabled,lock:n.classList.contains('is-locked')});}));
console.log('CLICK '+JSON.stringify(await nx()));
console.log('H_AFTER '+await head());
const g=await p.evaluate(()=>{const g=document.querySelector('.fl-game'); return !!(g&&g.offsetParent&&g.getBoundingClientRect().height>20);});
console.log('GAMEVIS '+g);
if(g){ console.log('GEO360 '+JSON.stringify(await p.evaluate(()=>{const box=document.querySelector('.fl-cards'); const b=box?box.getBoundingClientRect():null; const cs=[...document.querySelectorAll('.fl-card')]; const last=cs[cs.length-1]; const lb=last?last.getBoundingClientRect().bottom:0; const pics=cs.map(c=>{const q=c.getBoundingClientRect(); const pi=c.querySelector('.fl-pic'); const pq=pi?pi.getBoundingClientRect():null; return {h:Math.round(q.height),pic:pq?Math.round(pq.height):0,bottom:Math.round(q.bottom)};}); return {boxBottom:Math.round(b?b.bottom:0),lastBottom:Math.round(lb),outside:Math.round(Math.max(0,lb-(b?b.bottom:0))),pics};})));
  await p.screenshot({path:'/tmp/g360.png'}); }
console.log('DIAG '+(diag.slice(-1)[0]||'none'));
await br.close(); srv.kill(); process.exit(0);
