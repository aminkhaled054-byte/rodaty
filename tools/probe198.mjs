import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10311';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
for (const [W,H] of [[390,844],[1024,768]]){
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
  await bootGuest(p,BASE); await sleep(1500);
  await p.evaluate(()=>{location.hash='#/dars/kg1-adab2/11';}); await sleep(2800);
  const r=await p.evaluate(()=>{
    const pic=document.querySelector('.step-listen .step-pic');
    const head=document.querySelector('.dars-head .lesson-pic');
    const body=document.querySelector('.steps-body');
    const card=document.querySelector('.step-listen');
    // نسبة الفراغ: مساحة الشاشة اللي مفيش فيها أي عنصر مرئي جوّه منطقة الخطوات
    const els=[...document.querySelectorAll('.steps-body *')].filter(e=>{const q=e.getBoundingClientRect(); return q.width>10&&q.height>10&&getComputedStyle(e).visibility!=='hidden';});
    let empty=0;
    if(body){ const b=body.getBoundingClientRect(); const rows=Math.round(b.height/20); let used=0;
      for(let i=0;i<rows;i++){ const y=b.top+i*20+10;
        const hit=els.some(e=>{const q=e.getBoundingClientRect(); return q.top<=y&&q.bottom>=y&&q.width>10;});
        if(!hit) used++; }
      empty=rows?Math.round(used/rows*100):0; }
    return {pic: pic? [Math.round(pic.getBoundingClientRect().width), Math.round(pic.getBoundingClientRect().height)] : null,
      head: head? [Math.round(head.getBoundingClientRect().width)] : null,
      cardH: card? Math.round(card.getBoundingClientRect().height):null,
      emptyPct: empty};
  });
  console.log(`${W}x${H}`, JSON.stringify(r));
  await p.screenshot({path:`/tmp/lesson2-${W}.png`});
  await p.close();
}
await br.close(); srv.kill();
