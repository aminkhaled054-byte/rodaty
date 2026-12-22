import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const W=+(process.argv[2]||390), H=+(process.argv[3]||844), TAG=process.argv[4]||'390';
const PORT='103'+(60+Math.floor(Math.random()*30));
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:W,height:1300,isMobile:W<600,hasTouch:true});
await bootGuest(p,BASE); await sleep(1400);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(3000);
await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide, .step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
await sleep(9000);
for (let i=0;i<4;i++){
  const vis=await p.evaluate(()=>{const g=document.querySelector('.fl-game'); return !!(g&&g.offsetParent&&g.getBoundingClientRect().height>20);});
  if(vis) break;
  await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); await sleep(1500);
  const cv=await p.evaluate(()=>{const c=[...document.querySelectorAll('.gt-canvas')].find(x=>x.offsetParent); return c?{x:c.getBoundingClientRect().x,y:c.getBoundingClientRect().y,w:c.getBoundingClientRect().width,h:c.getBoundingClientRect().height}:null;});
  if(cv){ await p.mouse.move(cv.x+10,cv.y+10); await p.mouse.down();
    for(let y=cv.y+10;y<cv.y+cv.h-10;y+=7){ for(let x=cv.x+10;x<cv.x+cv.w-10;x+=7){await p.mouse.move(x,y);} for(let x=cv.x+cv.w-10;x>cv.x+10;x-=7){await p.mouse.move(x,y);} }
    await p.mouse.up(); await sleep(1200); }
}
await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true}); await sleep(1500);
const st=await p.evaluate(()=>{
  const g=document.querySelector('.fl-game'); if(!g) return {game:0};
  const r=g.getBoundingClientRect();
  const tab=document.getElementById('tabs'); const tabTop=tab&&tab.getBoundingClientRect().height>4?tab.getBoundingClientRect().top:innerHeight;
  const cards=[...g.querySelectorAll('.fl-card')].map(c=>{const q=c.getBoundingClientRect(); return {h:Math.round(q.height),word:c.querySelector('.fl-word')?.textContent.trim()};});
  const t=[...g.querySelectorAll('.fl-hit')].map(b=>{const q=b.getBoundingClientRect(); return [Math.round(q.width),Math.round(q.height)];});
  // نسبة الفراغ في الشاشة فوق التاب بار
  const scrolls=[...document.querySelectorAll('.steps-body,.steps,.screen,main')].map(e=>e.scrollHeight-e.clientHeight).filter(x=>x>0);
  const deadTop=Math.max(0,Math.round(r.top));
  return {game:1,cards,targets:t.length,minTouch:Math.min(...t.map(x=>Math.min(x[0],x[1]))),
    gameTop:Math.round(r.top), gameH:Math.round(r.height), gameBottom:Math.round(r.bottom), tabTop:Math.round(tabTop),
    gapBelow:Math.round(tabTop-r.bottom), deadAbove:deadTop, scrollExtra:scrolls.length?Math.max(...scrolls):0,
    vh:innerHeight, nextDisabled:document.querySelector('.steps-next')?.disabled, fit:window.__flFit||null, lock:document.querySelector('.steps-lock')?.textContent.trim()};
});
console.log('STATE '+JSON.stringify(st));
console.log('FOOT '+JSON.stringify(await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].map(x=>({t:x.textContent.trim().slice(0,14),d:x.disabled})); return bs;})));
console.log('TITLE '+JSON.stringify(await p.evaluate(()=>document.querySelector('.fl-title')?.textContent)));
await p.evaluate(()=>{ window.scrollTo(0,0); [...document.querySelectorAll('.steps-body,.steps,.screen,main')].forEach(e=>e.scrollTop=0); });
await sleep(400);
await p.screenshot({path:`/tmp/fl2-${TAG}-start.png`});
// غلط: دوسة على جسم الكارت مش على الحرف
const wr=await p.evaluate(()=>{const c=document.querySelectorAll('.fl-card')[1]; if(!c) return 0; c.click(); return 1;});
await sleep(900);
const wrSt=await p.evaluate(()=>({say:document.querySelector('.fl-say')?.textContent.trim(),shake:document.querySelectorAll('.fl-card.is-shake').length}));
console.log('WRONG '+JSON.stringify(wrSt));
// ٥ دوسات غلط ورا بعض وبعدها دوسة صح — من غير reload
for(let i=0;i<4;i++){ await p.evaluate(()=>{const c=document.querySelectorAll('.fl-card')[1]; if(c) c.click();}); await sleep(350); }
const after5=await p.evaluate(()=>({say:document.querySelector('.fl-say')?.textContent.trim(),dots:document.querySelectorAll('.fl-dot.on').length}));
console.log('AFTER5 '+JSON.stringify(after5));
await p.evaluate(()=>{ window.scrollTo(0,0); [...document.querySelectorAll('.steps-body,.steps,.screen,main')].forEach(e=>e.scrollTop=0); }); await sleep(300);
await p.screenshot({path:`/tmp/fl2-${TAG}-wrong.png`});
// صح
const ok=await p.evaluate(()=>{const c=document.querySelectorAll('.fl-card')[0]; if(!c) return 0; c.click(); return 1;});
await sleep(1000);
await p.evaluate(()=>{ window.scrollTo(0,0); [...document.querySelectorAll('.steps-body,.steps,.screen,main')].forEach(e=>e.scrollTop=0); }); await sleep(300);
const okSt=await p.evaluate(()=>({say:document.querySelector('.fl-say')?.textContent.trim(),dotsOn:document.querySelectorAll('.fl-dot.on').length,dotsAll:document.querySelectorAll('.fl-dot').length,okWord:document.querySelectorAll('.fl-word.is-ok').length,next:!document.querySelector('.steps-next')?.disabled}));
console.log('OK '+JSON.stringify(okSt));
const after=await p.evaluate(()=>{const c=[...document.querySelectorAll('.fl-card')].map(x=>{const r=x.getBoundingClientRect();const kids=[...x.querySelectorAll('.fl-pic,.fl-word')].map(k=>{const q=k.getBoundingClientRect();return [Math.round(q.top-r.top),Math.round(q.bottom-r.bottom)];});return {h:Math.round(r.height),kids};});return c;});
console.log('AFTER_CARDS '+JSON.stringify(after));
console.log('FOOT2 '+JSON.stringify(await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].map(x=>({t:x.textContent.trim().slice(0,14),d:x.disabled})); return bs;})));
await p.screenshot({path:`/tmp/fl2-${TAG}-ok.png`});
await br.close(); srv.kill(); process.exit(0);
