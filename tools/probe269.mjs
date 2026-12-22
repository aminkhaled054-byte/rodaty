import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10473';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(4200);
const next=async(tag)=>{const s=await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height>6); const n=bs.find(b=>/التالي|خلّص|كمّل/.test(b.textContent)); if(!n) return {none:1}; const q=n.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2,t:n.textContent.trim(),d:n.disabled,lock:n.classList.contains('is-locked')};}); console.log('NEXT@'+tag+' '+JSON.stringify(s)); if(s.none) return; await p.mouse.click(s.x,s.y); await sleep(2800);};
const head=()=>p.evaluate(()=>[...document.querySelectorAll('.step-card')].filter(x=>x.getBoundingClientRect().height>20).map(x=>(x.querySelector('.step-h')||{}).textContent)[0]);
await next('1'); console.log('H '+await head());
await next('2'); console.log('H '+await head());
/* خطوة ٣: نرسم على الكانفس بإيدنا */
const cv=await p.evaluate(()=>{const c=[...document.querySelectorAll('canvas')].filter(x=>x.getBoundingClientRect().height>30); if(!c.length) return null; const b=c[0]; const q=b.getBoundingClientRect(); return {x:q.left,y:q.top,w:q.width,h:q.height,cls:b.className,id:b.id};});
console.log('CANVAS '+JSON.stringify(cv));
if(cv){
  await p.mouse.move(cv.x+cv.w*0.2, cv.y+cv.h*0.5); await p.mouse.down();
  for(let i=1;i<=24;i++){ await p.mouse.move(cv.x+cv.w*(0.2+0.6*i/24), cv.y+cv.h*(0.5+0.25*Math.sin(i/3))); await sleep(18); }
  await p.mouse.up(); await sleep(1200);
  console.log('AFTER_DRAW '+JSON.stringify(await p.evaluate(()=>({done:!!document.querySelector('.steps-foot .steps-next:not([disabled])'), lock:!!document.querySelector('.steps-foot .is-locked')}))));
}
await next('3'); console.log('H_FINAL '+await head());
await p.screenshot({path:'/tmp/step3.png'});
await br.close(); srv.kill(); process.exit(0);
