/* القياسات الأربعة على بيلد منشور. الاستخدام: node tools/domcheck5.mjs <BASE> <TAG> */
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.argv[2]||'https://aminkhaled054-byte.github.io/rodaty';
const TAG=process.argv[3]||'PAGES';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); p.setDefaultNavigationTimeout(45000);
const diag=[]; p.on('console',m=>{const t=m.text(); if(t.includes('lockdiag')) diag.push(t);});
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
console.log(TAG+'_VER '+await p.evaluate(()=>fetch('/version.json?cb='+Date.now()).then(r=>r.json()).then(j=>j.version).catch(()=>null)));
try{ await bootGuest(p,BASE); }catch(e){ console.log(TAG+'_BOOTERR '+String(e).slice(0,60)); }
await sleep(2500);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}).catch(()=>{}); await sleep(5200);
const head=()=>p.evaluate(()=>[...document.querySelectorAll('.step-card')].filter(x=>x.getBoundingClientRect().height>20).map(x=>(x.querySelector('.step-h')||{}).textContent)[0]).catch(()=>'ERR');
const clickNext=async()=>{const s=await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height>6); const n=bs.find(b=>/التالي|خلّص|كمّل/.test(b.textContent)); if(!n) return null; const q=n.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2,d:n.disabled,lock:n.classList.contains('is-locked'),t:n.textContent.trim()};}).catch(()=>null); if(!s) return null; await p.mouse.click(s.x,s.y); await sleep(2400); return s;};
console.log(TAG+'_H1 '+await head());
await clickNext(); console.log(TAG+'_H2 '+await head());
await clickNext(); console.log(TAG+'_H3 '+await head());
const cv=await p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); if(!c) return null; const q=c.getBoundingClientRect(); return {x:q.left,y:q.top,w:q.width,h:q.height};}).catch(()=>null);
if(cv){ await p.mouse.move(cv.x+15,cv.y+15); await p.mouse.down(); let f=false;
  for(let yy=cv.y+15; yy<cv.y+cv.h-15; yy+=14){ await p.mouse.move(f?cv.x+15:cv.x+cv.w-15, yy, {steps:5}); f=!f; }
  await p.mouse.up(); await sleep(2500); }
const t0=Date.now();
const st=await p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); const n=document.querySelector('.steps-foot .steps-next'); return {prog:c&&c.getAttribute('data-progress'),stroke:c&&c.getAttribute('data-stroke'),nextD:n&&n.disabled,nextLock:n&&n.classList.contains('is-locked')};}).catch(e=>({err:String(e).slice(0,40)}));
console.log(TAG+'_AFTER_DRAW '+JSON.stringify(st)+' respMs='+(Date.now()-t0));
console.log(TAG+'_H4 '+await head());
/* قفل «خلّص الدرس» قبل أي إجابة */
const lock=await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent); return bs.map(b=>({t:b.textContent.trim().slice(0,16),d:b.disabled,lock:b.classList.contains('is-locked')}));}).catch(()=>null);
console.log(TAG+'_FOOT_IN_GAME '+JSON.stringify(lock));
const before=await p.evaluate(()=>location.hash).catch(()=>'ERR');
const nb=await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent); const n=bs.find(b=>/خلّص|التالي|كمّل/.test(b.textContent)); if(!n) return null; const q=n.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2,t:n.textContent.trim()};}).catch(()=>null);
if(nb){ await p.mouse.click(nb.x,nb.y); await sleep(2200); }
const after=await p.evaluate(()=>location.hash).catch(()=>'ERR');
console.log(TAG+'_LOCK_CLICK '+JSON.stringify({before,after,changed:before!==after}));
/* هندسة الكروت ٣٩٠ */
const geo=async()=>p.evaluate(()=>{const box=document.querySelector('.fl-cards'); const b=box?box.getBoundingClientRect():null; const cards=[...document.querySelectorAll('.fl-card')].map(c=>{const q=c.getBoundingClientRect(); const pic=c.querySelector('.fl-pic'); const pq=pic?pic.getBoundingClientRect():null; return {h:Math.round(q.height),picH:pq?Math.round(pq.height):0,picInside:pq?(pq.top>=q.top-1&&pq.bottom<=q.bottom+1):null,bottom:Math.round(q.bottom)};}); const last=[...document.querySelectorAll('.fl-card')].pop(); const lb=last?last.getBoundingClientRect().bottom:0; return {vh:innerHeight,boxBottom:Math.round(b?b.bottom:0),lastBottom:Math.round(lb),outside:Math.round(Math.max(0,lb-(b?b.bottom:0))),cards};}).catch(e=>({err:String(e).slice(0,50)}));
console.log(TAG+'_GEO390 '+JSON.stringify(await geo()));
await p.screenshot({path:`/tmp/${TAG}-390.png`});
await p.setViewport({width:360,height:640,isMobile:true,hasTouch:true}); await sleep(1800);
console.log(TAG+'_GEO360 '+JSON.stringify(await geo()));
await p.screenshot({path:`/tmp/${TAG}-360.png`});
console.log(TAG+'_DIAG '+(diag.slice(-1)[0]||'none'));
await br.close(); process.exit(0);
