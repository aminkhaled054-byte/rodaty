import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10499';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1200);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage();
await p.setViewport({width:360,height:640,isMobile:true,hasTouch:true});
const st=()=>p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); const n=document.querySelector('.steps-foot .steps-next'); return {p:+(c?c.getAttribute('data-progress'):0),d:n?n.disabled:null,lock:n?n.classList.contains('is-locked'):null,head:[...document.querySelectorAll('.step-card')].filter(x=>x.getBoundingClientRect().height>20).map(x=>(x.querySelector('.step-h')||{}).textContent)[0]};}).catch(()=>({err:1}));
try {
  await bootGuest(p,BASE); await sleep(1200);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(4200);
  for(let i=0;i<2;i++){ await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent&&!b.disabled); const n=bs.find(b=>/التالي/.test(b.textContent)); if(n) n.click();}); await sleep(2300); }
  const cv=await p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); const q=c.getBoundingClientRect(); return {x:q.left,y:q.top,w:q.width,h:q.height};});
  await p.mouse.move(cv.x+15,cv.y+15); await p.mouse.down();
  let flip=false, seen50=null, seen90=null;
  for(let yy=cv.y+15; yy<cv.y+cv.h-15; yy+=14){
    await p.mouse.move(flip?cv.x+15:cv.x+cv.w-15, yy, {steps:5}); flip=!flip;
    await sleep(200);
    const s=await st();
    if(!seen50 && s.p>=45 && s.p<75) seen50=s;
    if(!seen90 && s.p>=90) { seen90=s; break; }
  }
  await p.mouse.up(); await sleep(800);
  console.log('AT50 '+JSON.stringify(seen50));
  console.log('AT90 '+JSON.stringify(seen90));
  console.log('FINAL '+JSON.stringify(await st()));
} catch(e){ console.log('ERR '+String(e).slice(0,140)); }
srv.kill(); await br.close(); process.exit(0);
