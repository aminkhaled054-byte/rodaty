/* القفل + حدود الكروت على مقاسين */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10456';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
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
    for(let y=cv.y+8;y<Math.min(cv.y+cv.h-8,820);y+=7){ for(let x=cv.x+8;x<cv.x+cv.w-8;x+=7){await p.mouse.move(x,y);} for(let x=cv.x+cv.w-8;x>cv.x+8;x-=7){await p.mouse.move(x,y);} }
    await p.mouse.up(); }catch(eM){} await sleep(900); }
}
const foot=async()=>p.evaluate(()=>[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].map(x=>({t:x.textContent.trim().slice(0,14),d:x.disabled})));
console.log('FOOT '+JSON.stringify(await foot()));
const h1=await p.evaluate(()=>location.hash);
await p.evaluate(()=>{const b=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].find(x=>/خلّص|التالي|كمّل/.test(x.textContent)); if(b) b.click();});
await sleep(900);
console.log('CLICK '+JSON.stringify({before:h1, after:await p.evaluate(()=>location.hash)}));
for(const H of (process.argv[2]||'844,640').split(',').map(Number)){
  await p.setViewport({width:390,height:H,isMobile:true,hasTouch:true}); await sleep(1200);
  const d=await p.evaluate(()=>{
    const g=document.querySelector('.fl-game'), cb=document.querySelector('.fl-cards'), card=g&&g.closest('.step-card');
    const R=e=>e?e.getBoundingClientRect():null;
    const cr=R(card), gr=R(g);
    const cards=[...document.querySelectorAll('.fl-card')].map(c=>{const q=c.getBoundingClientRect();const pic=c.querySelector('.fl-pic');const pq=pic?pic.getBoundingClientRect():null;return {h:Math.round(q.height),pic:pq?Math.round(pq.height):0,over:pq?Math.round(Math.max(0,pq.bottom-q.bottom, q.top-pq.top)):0};});
    return {vh:innerHeight, card:[Math.round(cr.top),Math.round(cr.bottom)], game:[Math.round(gr.top),Math.round(gr.bottom)], cardsBottom:cards.length?Math.round(document.querySelectorAll('.fl-card')[cards.length-1].getBoundingClientRect().bottom):0, cards, boxScroll: cb?cb.scrollHeight-cb.clientHeight:0};
  });
  console.log('H'+H+' '+JSON.stringify(d));
  await p.screenshot({path:`/tmp/lock-${H}.png`});
}
await br.close(); srv.kill(); process.exit(0);
