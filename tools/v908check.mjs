import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep0=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10493'; const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep0(1200);
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const W of [[360,640],[390,844]]) {
  const p=await br.newPage(); p.setDefaultNavigationTimeout(45000);
  await p.setViewport({width:W[0],height:W[1],isMobile:true,hasTouch:true});
  await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
  const ver=await p.evaluate(()=>fetch('/version.json?cb='+Date.now()).then(r=>r.json()).then(j=>j.version).catch(()=>null));
  try{ await bootGuest(p,BASE); }catch(e){}
  await sleep(2400);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}).catch(()=>{}); await sleep(5200);
  const nx=async()=>{await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent&&!b.disabled); const n=bs.find(b=>/التالي|خلّص|كمّل/.test(b.textContent)); if(n) n.click();}); await sleep(2300);};
  await nx(); await nx();
  const cv=await p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); if(!c) return null; const q=c.getBoundingClientRect(); return {x:q.left,y:q.top,w:q.width,h:q.height};}).catch(()=>null);
  if(cv){ await p.mouse.move(cv.x+15,cv.y+15); await p.mouse.down(); let f=false;
    for(let yy=cv.y+15; yy<cv.y+cv.h-15; yy+=14){ await p.mouse.move(f?cv.x+15:cv.x+cv.w-15, yy, {steps:5}); f=!f; }
    await p.mouse.up(); await sleep(2500); }
  await nx(); await sleep(1500);
  const m=await p.evaluate(()=>{
    const R=e=>{if(!e) return null; const q=e.getBoundingClientRect(); return {t:Math.round(q.top),b:Math.round(q.bottom),h:Math.round(q.height)};};
    const card=document.querySelector('.step-card.step-pos'); const cs=document.querySelector('.fl-cards');
    const cards=[...document.querySelectorAll('.fl-card')].map(c=>{const q=c.getBoundingClientRect(); const pi=c.querySelector('.fl-pic'); const pq=pi?pi.getBoundingClientRect():null; return {h:Math.round(q.height),pic:pq?Math.round(pq.height):0,b:Math.round(q.bottom)};});
    return {ver:null, head:[...document.querySelectorAll('.step-card')].filter(x=>x.getBoundingClientRect().height>20).map(x=>(x.querySelector('.step-h')||{}).textContent)[0],
      vh:innerHeight, card:R(card), cards:R(cs), scroll:[cs.scrollHeight,cs.clientHeight], hidden:Math.max(0,(cs.scrollHeight||0)-(cs.clientHeight||0)),
      lastCardBottom:cards.length?cards[cards.length-1].b:0, stepCardBottom:R(card)?R(card).b:0, outsideStepCard:R(card)?Math.max(0,(cards.length?cards[cards.length-1].b:0)-R(card).b):0,
      foot:R(document.querySelector('.steps-foot')), cardsData:cards};
  }).catch(e=>({err:String(e).slice(0,60)}));
  console.log('W'+W[0]+' '+JSON.stringify({ver,...m}));
  await p.screenshot({path:`/tmp/v908-${W[0]}.png`});
  await p.close();
}
srv.kill(); await br.close(); process.exit(0);
