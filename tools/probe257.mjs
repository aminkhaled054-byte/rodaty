/* هل «خلّص الدرس» بينقل قبل الإجابة؟ */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10457';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(900);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(2800);
await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
await sleep(8000);
for(let i=0;i<5;i++){
  let vis=false; try{ vis=await p.evaluate(()=>{const g=document.querySelector('.fl-game'); return !!(g&&g.offsetParent&&g.getBoundingClientRect().height>20);}); }catch(e){}
  if(vis) break;
  try{ await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); }catch(e){}
  await sleep(1300);
  let cv=null; try{ cv=await p.evaluate(()=>{const c=[...document.querySelectorAll('.gt-canvas')].find(x=>x.offsetParent); if(!c) return null; const r0=c.getBoundingClientRect(); window.scrollTo(0, Math.max(0, r0.top + window.scrollY - 140)); const r=c.getBoundingClientRect(); return {x:r.x,y:Math.max(60,r.y),w:r.width,h:Math.min(r.height, innerHeight-200)};}); }catch(e){}
  if(cv){ try{ await p.mouse.move(cv.x+8,cv.y+8); await p.mouse.down();
    for(let y=cv.y+8;y<Math.min(cv.y+cv.h-8,innerHeight?790:790);y+=7){ for(let x=cv.x+8;x<cv.x+cv.w-8;x+=7){await p.mouse.move(x,y);} for(let x=cv.x+cv.w-8;x>cv.x+8;x-=7){await p.mouse.move(x,y);} }
    await p.mouse.up(); }catch(eM){} await sleep(900); }
}
const foot=await p.evaluate(()=>[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].map(x=>({t:x.textContent.trim().slice(0,16),d:x.disabled,cls:x.className.slice(0,30)})));
const h0=await p.evaluate(()=>location.hash);
console.log('FOOT '+JSON.stringify(foot));
try{ await p.evaluate(()=>{const b=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].find(x=>/خلّص|التالي|كمّل/.test(x.textContent)); if(b) b.click();}); }catch(e){ console.log('CLICK_ERR '+e.message.slice(0,60)); }
await sleep(1200);
let h1=null; try{ h1=await p.evaluate(()=>location.hash); }catch(e){ h1='ctx-lost'; }
console.log('NAV '+JSON.stringify({before:h0, after:h1}));
await br.close(); srv.kill(); process.exit(0);
