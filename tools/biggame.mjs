import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10513';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1200);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
for (const W of [[768,1366],[1440,900],[390,844],[360,640]]) {
  const p=await br.newPage(); await p.setViewport({width:W[0],height:W[1],isMobile:false,hasTouch:true});
  try{
    await bootGuest(p,BASE); await sleep(1300);
    await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(4200);
    for(let i=0;i<2;i++){ await p.evaluate(()=>{const n=document.querySelector('.steps-foot .steps-next'); if(n&&!n.disabled) n.click();}); await sleep(2200); }
    const cv=await p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); if(!c) return null; const q=c.getBoundingClientRect(); return {x:q.left,y:q.top,w:q.width,h:q.height};});
    if(cv){ await p.mouse.move(cv.x+15,cv.y+15); await p.mouse.down(); let f=false;
      for(let yy=cv.y+15; yy<cv.y+cv.h-15; yy+=14){ await p.mouse.move(f?cv.x+15:cv.x+cv.w-15, yy, {steps:5}); f=!f; }
      await p.mouse.up(); await sleep(2400); }
    await p.evaluate(()=>{const n=document.querySelector('.steps-foot .steps-next'); if(n&&!n.disabled) n.click();}); await sleep(2000);
    const g=await p.evaluate(()=>{const box=document.querySelector('.fl-cards'); const cs=[...document.querySelectorAll('.fl-card')]; return {vh:innerHeight, boxH:box?box.clientHeight:null, dir:box?getComputedStyle(box).flexDirection:null, cards:cs.map(c=>{const q=c.getBoundingClientRect(); const pi=c.querySelector('.fl-pic'); const pq=pi?pi.getBoundingClientRect():null; return {h:Math.round(q.height),pic:pq?Math.round(pq.height):0};})};});
    console.log('G'+W[0]+' '+JSON.stringify(g));
  }catch(e){ console.log('G'+W[0]+' ERR '+String(e).slice(0,60)); }
  await p.close();
}
srv.kill(); await br.close(); process.exit(0);
