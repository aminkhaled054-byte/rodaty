import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10357';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
await bootGuest(p,BASE); await sleep(1500);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(3200);
const a=await p.evaluate(()=>({FL:typeof window.FindLetter, LW:!!window.LETTER_WORDS, w:(window.LETTER_WORDS||{})['kg1-ar-let-01'], stepPos:document.querySelectorAll('.step-pos').length}));
console.log('load', JSON.stringify(a), 'ERR', errs.slice(0,2).join('|'));
await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide, .step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
await sleep(9000);
for (let i=0;i<3;i++){
  await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); await sleep(1500);
  const cv=await p.evaluate(()=>{const c=[...document.querySelectorAll('.gt-canvas')].find(x=>x.offsetParent); return c?{x:c.getBoundingClientRect().x,y:c.getBoundingClientRect().y,w:c.getBoundingClientRect().width,h:c.getBoundingClientRect().height}:null;});
  if(cv){ await p.mouse.move(cv.x+10,cv.y+10); await p.mouse.down();
    for(let y=cv.y+10;y<cv.y+cv.h-10;y+=7){ for(let x=cv.x+10;x<cv.x+cv.w-10;x+=7){await p.mouse.move(x,y);} for(let x=cv.x+cv.w-10;x>cv.x+10;x-=7){await p.mouse.move(x,y);} }
    await p.mouse.up(); await sleep(1000); }
}
const b=await p.evaluate(()=>{const c=[...document.querySelectorAll('.steps-body > .step-card')].filter(x=>x.offsetParent&&x.getBoundingClientRect().height>10)[0];
  return {head:c?c.querySelector('.step-h')?.textContent:null, cls:c?.className, fl:document.querySelectorAll('.fl-game').length,
    posHtml:(document.querySelector('.step-pos')||{}).innerHTML?.replace(/\s+/g,' ').slice(0,300)};});
console.log('at4', JSON.stringify(b), 'ERR', errs.slice(0,3).join('|'));
await br.close(); srv.kill();
