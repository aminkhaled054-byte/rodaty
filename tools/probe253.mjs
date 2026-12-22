import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const W=+(process.argv[2]||390), H=+(process.argv[3]||844), TAG=process.argv[4]||'390';
const PORT='103'+(60+Math.floor(Math.random()*30));
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
await bootGuest(p,BASE); await sleep(1400);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(3000);
await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide, .step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
await sleep(9000);
for (let i=0;i<4;i++){
  const vis=await p.evaluate(()=>{const g=document.querySelector('.fl-game'); return !!(g&&g.offsetParent&&g.getBoundingClientRect().height>20);});
  if(vis){
    const h1=await p.evaluate(()=>{const g=document.querySelector('.fl-game'),s=document.querySelector('.fl-say'),cb=document.querySelector('.fl-cards');const R=e=>e?[Math.round(e.getBoundingClientRect().height),getComputedStyle(e).display,Math.round(e.getBoundingClientRect().top)]:null;const card=g.closest('.step-card');const kids=card?[...card.children].map(k=>[k.className||k.tagName,Math.round(k.getBoundingClientRect().height),getComputedStyle(k).display]):[];return {cards:[...document.querySelectorAll('.fl-card')].map(x=>Math.round(x.getBoundingClientRect().height)),say:R(s),box:R(cb),game:R(g),cardH:card?Math.round(card.getBoundingClientRect().height):0,kids:kids,fit:window.__flFit};});
    await p.evaluate(()=>{const c=document.querySelectorAll('.fl-card')[0]; if(c) c.click();});
    await sleep(450);
    const h2=await p.evaluate(()=>{const g=document.querySelector('.fl-game'),s=document.querySelector('.fl-say'),cb=document.querySelector('.fl-cards');const R=e=>e?[Math.round(e.getBoundingClientRect().height),getComputedStyle(e).display,Math.round(e.getBoundingClientRect().top)]:null;const card=g.closest('.step-card');const kids=card?[...card.children].map(k=>[k.className||k.tagName,Math.round(k.getBoundingClientRect().height),getComputedStyle(k).display]):[];return {cards:[...document.querySelectorAll('.fl-card')].map(x=>Math.round(x.getBoundingClientRect().height)),say:R(s),box:R(cb),game:R(g),cardH:card?Math.round(card.getBoundingClientRect().height):0,kids:kids,fit:window.__flFit};});
    const ins=await p.evaluate(()=>[...document.querySelectorAll('.fl-card')].map(x=>{const r=x.getBoundingClientRect();return [...x.querySelectorAll('.fl-pic,.fl-word')].map(k=>{const q=k.getBoundingClientRect();return [Math.round(q.top-r.top),Math.round(q.bottom-r.bottom)];});}));
    console.log('CARDS_BEFORE '+JSON.stringify(h1));
    console.log('CARDS_AFTER '+JSON.stringify(h2));
    console.log('INSIDE '+JSON.stringify(ins));
    const wordv=await p.evaluate(()=>{const c=document.querySelector('.fl-card'); if(!c) return null; const w=c.querySelector('.fl-word'); if(!w) return null; const r=w.getBoundingClientRect(); const cx=r.left+r.width/2, cy=r.top+r.height/2; const top=document.elementFromPoint(cx,cy); return {word:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)], topEl:top?(top.className||top.tagName):null, covered: !!(top && !w.contains(top) && top!==w), stars:document.querySelectorAll('.fl-bigstar').length};});
    console.log('WORD '+JSON.stringify(wordv));
    await p.screenshot({path:'/tmp/fl9-solved.png'});
    break;
  }
  await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); await sleep(1500);
  const cv=await p.evaluate(()=>{const c=[...document.querySelectorAll('.gt-canvas')].find(x=>x.offsetParent); return c?{x:c.getBoundingClientRect().x,y:c.getBoundingClientRect().y,w:c.getBoundingClientRect().width,h:c.getBoundingClientRect().height}:null;});
  if(cv){ await p.mouse.move(cv.x+10,cv.y+10); await p.mouse.down();
    for(let y=cv.y+10;y<cv.y+cv.h-10;y+=7){ for(let x=cv.x+10;x<cv.x+cv.w-10;x+=7){await p.mouse.move(x,y);} for(let x=cv.x+cv.w-10;x>cv.x+10;x-=7){await p.mouse.move(x,y);} }
    await p.mouse.up(); await sleep(1200); }
}
const before=await p.evaluate(()=>[...document.querySelectorAll('.fl-card')].map(x=>Math.round(x.getBoundingClientRect().height)));
console.log('BEFORE '+JSON.stringify(before));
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
await p.evaluate(()=>{ window.scrollTo(0,0); [...document.querySelectorAll('.steps-body,.steps,.screen,main')].forEach(e=>e.scrollTop=0); });
await sleep(400);
await p.screenshot({path:`/tmp/fl2-${TAG}-start.png`});
// غلط: دوسة على جسم الكارت مش على الحرف
const wr=await p.evaluate(()=>{const w=document.querySelector('.fl-card .fl-word'); if(!w) return 0; w.click(); return 1;});
await sleep(900);
const wrSt=await p.evaluate(()=>({say:document.querySelector('.fl-say')?.textContent.trim(),shake:document.querySelectorAll('.fl-card.is-shake').length}));
console.log('WRONG '+JSON.stringify(wrSt));
await p.evaluate(()=>{ window.scrollTo(0,0); [...document.querySelectorAll('.steps-body,.steps,.screen,main')].forEach(e=>e.scrollTop=0); }); await sleep(300);
await p.screenshot({path:`/tmp/fl2-${TAG}-wrong.png`});
// صح
const ok=await p.evaluate(()=>{const c=document.querySelectorAll('.fl-card')[0]; if(!c) return 0; c.click(); return 1;});
await sleep(400);
const afterH=await p.evaluate(()=>[...document.querySelectorAll('.fl-card')].map(x=>Math.round(x.getBoundingClientRect().height)));
console.log('AFTERH '+JSON.stringify(afterH));
const inside=await p.evaluate(()=>[...document.querySelectorAll('.fl-card')].map(x=>{const r=x.getBoundingClientRect();return [...x.querySelectorAll('.fl-pic,.fl-word')].map(k=>{const q=k.getBoundingClientRect();return [Math.round(q.top-r.top),Math.round(q.bottom-r.bottom)];});}));
console.log('INSIDE '+JSON.stringify(inside));
await sleep(600);
await p.evaluate(()=>{ window.scrollTo(0,0); [...document.querySelectorAll('.steps-body,.steps,.screen,main')].forEach(e=>e.scrollTop=0); }); await sleep(300);
const okSt=await p.evaluate(()=>({say:document.querySelector('.fl-say')?.textContent.trim(),ok:document.querySelectorAll('.fl-word-ok').length,stars:document.querySelectorAll('.fl-okmark,.fl-star.on').length}));
console.log('OK '+JSON.stringify(okSt));
await p.screenshot({path:`/tmp/fl2-${TAG}-ok.png`});
await br.close(); srv.kill(); process.exit(0);
