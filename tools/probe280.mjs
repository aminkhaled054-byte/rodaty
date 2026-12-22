import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep0=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10491'; const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep0(1200);
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); p.setDefaultNavigationTimeout(45000);
await p.setViewport({width:360,height:640,isMobile:true,hasTouch:true});
await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
try{ await bootGuest(p,BASE); }catch(e){}
await sleep(2500);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(5200);
const nx=async()=>{await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent&&!b.disabled); const n=bs.find(b=>/التالي|خلّص|كمّل/.test(b.textContent)); if(n) n.click();}); await sleep(2300);};
await nx(); await nx();
const cv=await p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); if(!c) return null; const q=c.getBoundingClientRect(); return {x:q.left,y:q.top,w:q.width,h:q.height};});
if(cv){ await p.mouse.move(cv.x+15,cv.y+15); await p.mouse.down(); let f=false;
  for(let yy=cv.y+15; yy<cv.y+cv.h-15; yy+=14){ await p.mouse.move(f?cv.x+15:cv.x+cv.w-15, yy, {steps:5}); f=!f; }
  await p.mouse.up(); await sleep(2500); }
await nx(); await sleep(1200);
console.log('HEAD '+await p.evaluate(()=>[...document.querySelectorAll('.step-card')].filter(x=>x.getBoundingClientRect().height>20).map(x=>(x.querySelector('.step-h')||{}).textContent)[0]));
console.log('FOOTKIDS '+JSON.stringify(await p.evaluate(()=>{const f=document.querySelector('.steps-foot'); const out=[]; f.querySelectorAll('*').forEach(e=>{const q=e.getBoundingClientRect(); if(q.height>2) out.push({c:(e.className||e.tagName).toString().slice(0,26),h:Math.round(q.height),top:Math.round(q.top),txt:(e.textContent||'').trim().slice(0,14)});}); const cs=getComputedStyle(f); return {h:Math.round(f.getBoundingClientRect().height),pad:cs.padding,gap:cs.gap,kids:out.slice(0,10)};})));
console.log('CHAIN '+JSON.stringify(await p.evaluate(()=>{
  const R=e=>{if(!e) return null; const q=e.getBoundingClientRect(); return [Math.round(q.top),Math.round(q.bottom),Math.round(q.height)];};
  const card=document.querySelector('.step-card.step-pos');
  return {
    vh:innerHeight, scrollH:document.documentElement.scrollHeight,
    card:R(card), game:R(document.querySelector('.fl-game')), bar:R(document.querySelector('.fl-bar')),
    cards:R(document.querySelector('.fl-cards')), cardsScroll:(()=>{const c=document.querySelector('.fl-cards'); return c?[c.scrollHeight,c.clientHeight]:null;})(),
    foot:R(document.querySelector('.steps-foot')), tabs:R(document.querySelector('#tabs')),
    body:R(document.querySelector('.steps-body')), steps:R(document.querySelector('.steps')),
    cardStyle:(()=>{const c=document.querySelector('.step-card.step-pos'); const s=getComputedStyle(c); return {h:s.height,minH:s.minHeight,maxH:s.maxHeight,flex:s.flex,padding:s.padding};})()
  };
})));
await p.screenshot({path:'/tmp/game360.png'});
srv.kill(); await br.close(); process.exit(0);
