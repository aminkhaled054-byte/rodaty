import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10351';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1400);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(3000);
const info=()=>{const c=[...document.querySelectorAll('.steps-body > .step-card')].filter(x=>x.offsetParent&&x.getBoundingClientRect().height>10)[0];
  const cv=[...document.querySelectorAll('.gt-canvas')].find(x=>x.offsetParent);
  const n=document.querySelector('.steps-next');
  return {head:c?c.querySelector('.step-h')?.textContent.trim().slice(0,24):null, cls:c?c.className.slice(0,30):null,
    canvas: cv?[Math.round(cv.getBoundingClientRect().width),Math.round(cv.getBoundingClientRect().height)]:null,
    cov: document.querySelector('.gt-canvas')?.getAttribute('data-progress'), next:n?n.disabled:null, chips:[...document.querySelectorAll('.wchip')].filter(e=>e.offsetParent).length};};
for (let i=0;i<7;i++){
  const st=await p.evaluate(info);
  console.log('i'+i, JSON.stringify(st));
  if (st.cls && /step-pos/.test(st.cls)) break;
  if (st.canvas && st.canvas[0]>40) {
    const box=await p.evaluate(()=>{const cv=[...document.querySelectorAll('.gt-canvas')].find(x=>x.offsetParent); const r=cv.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height};});
    await p.mouse.move(box.x+10, box.y+10);
    await p.mouse.down();
    for (let y=box.y+10; y<box.y+box.h-10; y+=7){
      for (let x=box.x+10; x<box.x+box.w-10; x+=7){ await p.mouse.move(x,y); }
      for (let x=box.x+box.w-10; x>box.x+10; x-=7){ await p.mouse.move(x,y); }
    }
    await p.mouse.up();
    await sleep(1200);
    console.log('  after-trace', JSON.stringify(await p.evaluate(info)));
  }
  await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide, .step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
  await sleep(600);
  await p.evaluate(()=>{const s=document.querySelector('.mic-skip'); if(s&&s.offsetParent) s.click();});
  await sleep(600);
  await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();});
  await sleep(2200);
}
const fin=await p.evaluate(info); console.log('final', JSON.stringify(fin));
await p.screenshot({path:'/tmp/alef-step4-390.png'});
await br.close(); srv.kill();
