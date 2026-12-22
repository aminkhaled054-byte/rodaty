import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10347';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1400);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/29';}); await sleep(3000);
// ١) اسمع ثم استنى الحارس
await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide, .step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
await sleep(9000);
await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); await sleep(1800);
// ٢) خطوة انطق: جرّب التخطي أو المايك ثم التالي
await p.evaluate(()=>{const s=document.querySelector('.mic-skip'); if(s&&s.offsetParent) s.click();}); await sleep(1500);
await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); await sleep(2000);
// ٣) اكتب: ارسم مسار كثيف بأحداث لمس حقيقية على الكانفس
const box=await p.evaluate(()=>{const c=[...document.querySelectorAll('.tp-canvas')].find(x=>x.offsetParent); if(!c) return null; const r=c.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height};});
if (box) {
  const t=p.touchscreen;
  await t.touchStart(box.x+6, box.y+6);
  const stepX=8, stepY=8;
  for (let y=box.y+6; y<box.y+box.h-6; y+=stepY){
    for (let x=box.x+6; x<box.x+box.w-6; x+=stepX){ await t.touchMove(x,y); }
    for (let x=box.x+box.w-6; x>box.x+6; x-=stepX){ await t.touchMove(x,y); }
  }
  await t.touchEnd();
  await sleep(1200);
}
const cov=await p.evaluate(()=>window.__tp||null);
await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); await sleep(2000);
const r=await p.evaluate(()=>{const c=[...document.querySelectorAll('.steps-body > .step-card')].filter(x=>x.offsetParent&&x.getBoundingClientRect().height>10)[0];
  return {cov:window.__tp||null, head:c?c.querySelector('.step-h')?.textContent.trim().slice(0,30):null,
    wchip:document.querySelectorAll('.wchip').length, chipsVisible:[...document.querySelectorAll('.wchip')].filter(e=>e.offsetParent).length,
    next:document.querySelector('.steps-next')?.disabled};});
console.log(JSON.stringify(r));
await p.screenshot({path:'/tmp/step4-alef-live-390.png'});
await br.close(); srv.kill();
