import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10211';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const [W,H] of [[390,844],[768,1024],[1024,768],[1512,860]]) {
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  await bootGuest(p,BASE); await sleep(1400);
  await p.evaluate(()=>{ const L=window.TEST_BANKS.kg1_ar.lessons.find(x=>x.lesson_id==='kg1-ar-let-01'); L.questions=[L.questions[0]]; });
  await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(3000);
  await p.evaluate(()=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>/أَسَد/.test(x.textContent)); if(b) b.click();});
  await sleep(500);
  const r=await p.evaluate(()=>{
    const bub=document.querySelectorAll('.lk-bubble').length;
    const kid=document.querySelectorAll('.level-kid.is-on').length;
    const fb=document.querySelector('.ts-fb');
    const opts=[...document.querySelectorAll('.ts-opt')];
    const tab=document.getElementById('tabs');
    const hear=document.querySelector('.ts-hear');
    const q=document.querySelector('.ts-q');
    let ov=0, ovHear=0, ovQ=0;
    if(bub){ const b=document.querySelector('.lk-bubble').getBoundingClientRect();
      const hit=(r2)=>Math.max(0,Math.min(b.right,r2.right)-Math.max(b.left,r2.left))*Math.max(0,Math.min(b.bottom,r2.bottom)-Math.max(b.top,r2.top));
      opts.forEach(o=>ov+=hit(o.getBoundingClientRect()));
      if(tab&&tab.getBoundingClientRect().height>4) ov+=hit(tab.getBoundingClientRect());
      if(hear) ovHear=hit(hear.getBoundingClientRect());
      if(q) ovQ=hit(q.getBoundingClientRect());
    }
    return {bubble:bub, kidOn:kid, praise:(fb?fb.textContent.trim().slice(0,24):null), optsOv:Math.round(ov), hearOv:Math.round(ovHear), qOv:Math.round(ovQ)};
  });
  console.log(`${W}x${H}`, JSON.stringify(r));
  await p.close();
}
await br.close(); srv.kill();
