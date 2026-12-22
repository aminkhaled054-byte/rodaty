import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='https://aminkhaled054-byte.github.io/rodaty';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); p.setDefaultNavigationTimeout(45000);
await p.setViewport({width:360,height:640,isMobile:true,hasTouch:true});
await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
try{ await bootGuest(p,BASE); }catch(e){}
await sleep(2400);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}).catch(()=>{}); await sleep(5200);
const nx=async()=>{await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent&&!b.disabled); const n=bs.find(b=>/التالي|خلّص|كمّل/.test(b.textContent)); if(n) n.click();}); await sleep(2300);};
await nx(); await nx();
const cv=await p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); if(!c) return null; const q=c.getBoundingClientRect(); return {x:q.left,y:q.top,w:q.width,h:q.height};}).catch(()=>null);
if(cv){ await p.mouse.move(cv.x+15,cv.y+15); await p.mouse.down(); let f=false;
  for(let yy=cv.y+15; yy<cv.y+cv.h-15; yy+=14){ await p.mouse.move(f?cv.x+15:cv.x+cv.w-15, yy, {steps:5}); f=!f; }
  await p.mouse.up(); await sleep(2400); }
await nx(); await sleep(1500);
/* دوسة على الكارت الصح (أَسَد) بإحداثيات حقيقية */
const ans=await p.evaluate(()=>{const c=[...document.querySelectorAll('.fl-card')].find(x=>/أَسَد|اسد/.test(x.textContent)); if(!c) return null; const q=c.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2,t:c.textContent.trim().slice(0,10),w:Math.round(q.width),h:Math.round(q.height)};});
console.log('ANSWER '+JSON.stringify(ans));
if(ans){ await p.mouse.click(ans.x,ans.y); await sleep(1600); }
console.log('AFTER '+JSON.stringify(await p.evaluate(()=>({solved:!!document.querySelector('.fl-card.is-solved'), foot:[...document.querySelectorAll('.steps-foot button,.steps-foot .btn')].filter(b=>b.offsetParent).map(b=>({t:b.textContent.trim().slice(0,14),d:b.disabled,lock:b.classList.contains('is-locked')}))})).catch(e=>({err:1}))));
await p.screenshot({path:'/tmp/play360.png'});
await br.close(); process.exit(0);
