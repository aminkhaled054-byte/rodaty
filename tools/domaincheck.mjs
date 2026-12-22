/* قياس على الدومين نفسه — القفل وحدود الكروت */
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='https://hamza.mofawadpro.tech';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
const ver=await p.evaluate(()=>fetch('/version.json?cb='+Date.now()).then(r=>r.json()).then(j=>j.version)).catch(()=>null);
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(3200);
await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
await sleep(8000);
for(let i=0;i<5;i++){
  const vis=await p.evaluate(()=>{const g=document.querySelector('.fl-game'); return !!(g&&g.offsetParent&&g.getBoundingClientRect().height>20);});
  if(vis) break;
  await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); await sleep(1400);
  const cv=await p.evaluate(()=>{const c=[...document.querySelectorAll('.gt-canvas')].find(x=>x.offsetParent); if(!c) return null; c.scrollIntoView({block:'center'}); const r=c.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height};});
  if(cv){ try{ await p.mouse.move(cv.x+8,cv.y+8); await p.mouse.down();
    for(let y=cv.y+8;y<Math.min(cv.y+cv.h-8,820);y+=7){ for(let x=cv.x+8;x<cv.x+cv.w-8;x+=7){await p.mouse.move(x,y);} for(let x=cv.x+cv.w-8;x>cv.x+8;x-=7){await p.mouse.move(x,y);} }
    await p.mouse.up(); }catch(eM){} await sleep(900); }
}
console.log('VER '+ver);
const foot=await p.evaluate(()=>[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].map(x=>({t:x.textContent.trim().slice(0,14),d:x.disabled})));
const h0=await p.evaluate(()=>location.hash);
await p.evaluate(()=>{const b=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].find(x=>/خلّص|التالي|كمّل/.test(x.textContent)); if(b) b.click();});
await sleep(900);
console.log('LOCK '+JSON.stringify({foot, before:h0, after:await p.evaluate(()=>location.hash)}));
for(const H of [844,640]){
  await p.setViewport({width:390,height:H,isMobile:true,hasTouch:true}); await sleep(1200);
  const d=await p.evaluate(()=>{
    const g=document.querySelector('.fl-game'), card=g&&g.closest('.step-card'), cb=document.querySelector('.fl-cards');
    const R=e=>e?e.getBoundingClientRect():null; const cr=R(card);
    const cards=[...document.querySelectorAll('.fl-card')].map(c=>{const q=c.getBoundingClientRect();const pic=c.querySelector('.fl-pic');const pq=pic?pic.getBoundingClientRect():null;return {h:Math.round(q.height),pic:pq?Math.round(pq.height):0,over:pq?Math.round(Math.max(0,pq.bottom-q.bottom,q.top-pq.top)):0};});
    const last=document.querySelectorAll('.fl-card'); const lb=last.length?last[last.length-1].getBoundingClientRect().bottom:0;
    return {vh:innerHeight, cardBottom:Math.round(cr.bottom), lastCardBottom:Math.round(lb), cards, boxScroll:cb?cb.scrollHeight-cb.clientHeight:0};
  });
  console.log('H'+H+' '+JSON.stringify(d));
  await p.screenshot({path:`/tmp/dom-${H}.png`});
}
await br.close(); process.exit(0);
