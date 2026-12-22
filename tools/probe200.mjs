import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10213';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
for (const [W,H] of [[390,844],[430,932],[768,1024],[1024,768],[1512,860]]) {
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  await bootGuest(p,BASE); await sleep(1300);
  await p.evaluate(()=>{ const L=window.TEST_BANKS.kg1_ar.lessons.find(x=>x.lesson_id==='kg1-ar-let-01'); L.questions=[L.questions[0]]; });
  await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
  await p.evaluate(()=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>/أَسَد/.test(x.textContent)); if(b) b.click();});
  await sleep(900);
  const r=await p.evaluate(()=>{
    const img=document.querySelector('.lk-face');
    const row=img?img.parentElement:null;
    if(!img) return {img:0, row:!!row};
    const b=img.getBoundingClientRect(); const rr=row?row.getBoundingClientRect():null;
    const card=document.querySelector('.ts-q')||document.querySelector('.step-card')||document.querySelector('.ts-card');
    const cb=card?card.getBoundingClientRect():null;
    const others=[...document.querySelectorAll('.ts-opt,.ts-hear,.ts-q,#tabs,.ts-fb')];
    const hit=(a,c)=>Math.max(0,Math.min(a.right,c.right)-Math.max(a.left,c.left))*Math.max(0,Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top));
    let ov=0; others.forEach(o=>{ if(o.contains(img)) return; const ob=o.getBoundingClientRect(); if(ob.width>2) ov+=hit(b,ob); });
    return {img:1, nat:img.naturalWidth, src:(img.getAttribute('src')||'').split('/').pop(), w:Math.round(b.width), h:Math.round(b.height),
      inRow: !!(rr && b.top>=rr.top-1 && b.bottom<=rr.bottom+1), hostCls:(rr?rr.className:''),
      inCard: !!(cb && b.top>=cb.top-1 && b.bottom<=cb.bottom+1 && b.left>=cb.left-1 && b.right<=cb.right+1),
      pos:getComputedStyle(img).position, ov:Math.round(ov), praise:(row?row.textContent.trim().slice(0,18):'')};
  });
  console.log(`${W}x${H}`, JSON.stringify(r));
  if(W===390) await p.screenshot({path:'/tmp/praise-390.png'}); if(W===1024) await p.screenshot({path:'/tmp/praise-1024.png'});
  await p.close();
}
await br.close(); srv.kill();
