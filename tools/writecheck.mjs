import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10997';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(900);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--mute-audio']});
const p=await br.newPage();
await p.setViewport({width:360,height:791,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(5000);
// نوصل لخطوة «اكتب» (٣)
for (let k=0;k<4;k++){
  await p.evaluate((kk)=>{const d=document.querySelector('.steps-dots .step-dot[data-step="'+kk+'"]'); if(d) d.click();},k);
  await sleep(2200);
  const t=await p.evaluate(()=>(document.querySelector('.step-h')||{}).textContent||'');
  console.log('step', k+1, t);
  if(/اكتب/.test(t)) break;
}
const info=await p.evaluate(()=>{
  const w=document.querySelector('.trace-wrap'); const c=w&&w.querySelector('canvas');
  if(!c) return null;
  const r=c.getBoundingClientRect();
  return {x:r.x,y:r.y,w:r.width,h:r.height, gt:!!window.GuidedTrace};
});
console.log('trace', JSON.stringify(info));
if(info){
  // خربشة عشوائية: زجزاج مش متبع الشكل
  const x0=info.x+info.w*0.2, y0=info.y+info.h*0.3;
  await p.mouse.move(x0,y0); await p.mouse.down();
  for(let i=0;i<14;i++){ await p.mouse.move(x0+ (i%2? 90:-40), y0 + i*9); await sleep(16); }
  await p.mouse.up(); await sleep(700);
  const st1=await p.evaluate(()=>{const w=document.querySelector('.trace-wrap'); const g=w&&w.__gt; return null;});
  const dbg=await p.evaluate(()=>{ try{return window.__gtDebug?window.__gtDebug():null;}catch(e){return 'err';} });
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/خلصت/.test(x.textContent)); if(b)b.click();});
  await sleep(1200);
  const after=await p.evaluate(()=>({hint:(document.querySelector('.trace-hint')||{}).textContent||'',
     step:(document.querySelector('.step-h')||{}).textContent||'',
     skip: !!document.querySelector('.trace-skip'),
     won: (document.querySelector('.trace-wrap')||{}).__state? document.querySelector('.trace-wrap').__state().won : null}));
  console.log('scribble-dbg', JSON.stringify(dbg));
  console.log('after-scribble', JSON.stringify(after));
  await p.screenshot({path:'/tmp/v970-write.png'});
}
await br.close(); srv.kill();
