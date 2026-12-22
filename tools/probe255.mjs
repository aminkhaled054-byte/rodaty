/* نفس الشاشة، ارتفاع متغيّر: هل الكروت بتتقص؟ */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10450';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const W=+(process.argv[2]||390);
const p=await br.newPage(); await p.setViewport({width:W,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(700);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(2600);
await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
await sleep(7500);
for(let i=0;i<5;i++){
  const vis=await p.evaluate(()=>{const g=document.querySelector('.fl-game'); return !!(g&&g.offsetParent&&g.getBoundingClientRect().height>20);});
  if(vis) break;
  await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); await sleep(1300);
  const cv=await p.evaluate(()=>{const c=[...document.querySelectorAll('.gt-canvas')].find(x=>x.offsetParent); if(!c) return null; c.scrollIntoView({block:'center'}); const r=c.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height};});
  if(cv){ try{ await p.mouse.move(cv.x+8,cv.y+8); await p.mouse.down();
    for(let y=cv.y+8;y<Math.min(cv.y+cv.h-8,830);y+=7){ for(let x=cv.x+8;x<cv.x+cv.w-8;x+=7){await p.mouse.move(x,y);} for(let x=cv.x+cv.w-8;x>cv.x+8;x-=7){await p.mouse.move(x,y);} }
    await p.mouse.up(); }catch(eM){console.log('trace-err '+eM.message.slice(0,60));} await sleep(900); }
}
for(const H of (process.argv[3]||'640,720,840').split(',').map(Number)){
  await p.setViewport({width:W,height:H,isMobile:true,hasTouch:true}); await sleep(1400);
  const st=await p.evaluate(()=>{
    const g=document.querySelector('.fl-game'); if(!g) return {game:0};
    const gr=g.getBoundingClientRect();
    const cards=[...g.querySelectorAll('.fl-card')].map(c=>{
      const q=c.getBoundingClientRect();
      const kids=[...c.querySelectorAll('.fl-word,.fl-pic,.fl-hit,.fl-hits,.fl-cap')].map(k=>k.getBoundingClientRect());
      const cb=Math.max(q.bottom,...kids.map(k=>k.bottom));
      const ct=Math.min(q.top,...kids.map(k=>k.top));
      return {h:Math.round(q.height), top:Math.round(q.top), bottom:Math.round(q.bottom), clipB:Math.round(cb-q.bottom), clipT:Math.round(q.top-ct), word:(c.querySelector('.fl-word')||{}).textContent};
    });
    const tab=document.getElementById('tabs'); const tabTop=tab&&tab.getBoundingClientRect().height>4?tab.getBoundingClientRect().top:innerHeight;
    return {vh:innerHeight, gameTop:Math.round(gr.top), gameBottom:Math.round(gr.bottom), tabTop:Math.round(tabTop),
      pics:[...g.querySelectorAll('.fl-pic')].map(x=>{const q=x.getBoundingClientRect();return [Math.round(q.width),Math.round(q.height)];}),
      cards, fit:window.__flFit, footH:document.querySelector('.steps-foot')?.offsetHeight,
      bodyH:document.querySelector('.steps-body')?.clientHeight,
      scrolls:[...document.querySelectorAll('.steps-body,.steps,.screen,main')].map(e=>e.scrollHeight-e.clientHeight).filter(x=>x>0)};
  });
  console.log('H'+H+' '+JSON.stringify(st));
  await p.screenshot({path:`/tmp/fl4-${W}x${H}.png`});
}
await br.close(); srv.kill(); process.exit(0);
