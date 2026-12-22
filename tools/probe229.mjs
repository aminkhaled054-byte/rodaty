import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10411';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1400);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(3000);
await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide, .step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
await sleep(9000);
for (let i=0;i<4;i++){
  const vis=await p.evaluate(()=>{const g=document.querySelector('.fl-game'); return !!(g&&g.offsetParent&&g.getBoundingClientRect().height>20);});
  if(vis) break;
  await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); await sleep(1500);
  const cv=await p.evaluate(()=>{const c=[...document.querySelectorAll('.gt-canvas')].find(x=>x.offsetParent); return c?{x:c.getBoundingClientRect().x,y:c.getBoundingClientRect().y,w:c.getBoundingClientRect().width,h:c.getBoundingClientRect().height}:null;});
  if(cv){ await p.mouse.move(cv.x+10,cv.y+10); await p.mouse.down();
    for(let y=cv.y+10;y<cv.y+cv.h-10;y+=7){ for(let x=cv.x+10;x<cv.x+cv.w-10;x+=7){await p.mouse.move(x,y);} for(let x=cv.x+cv.w-10;x>cv.x+10;x-=7){await p.mouse.move(x,y);} }
    await p.mouse.up(); await sleep(1200); }
}
const dump=await p.evaluate(()=>{
  const card=document.querySelector('.fl-game')?.closest('.step-card');
  const body=document.querySelector('.steps-body');
  const rows=[];
  if(card){ Array.prototype.slice.call(card.children).forEach(ch=>{const r=ch.getBoundingClientRect(); const cs=getComputedStyle(ch);
    rows.push({cls:ch.className, disp:cs.display, y:Math.round(r.top), h:Math.round(r.height), txt:(ch.textContent||'').trim().slice(0,28)});}); }
  const lockEl=document.querySelector('.steps-lock');
  return {card:card?{cls:card.className,y:Math.round(card.getBoundingClientRect().top),h:Math.round(card.getBoundingClientRect().height)}:null,
    body:body?{y:Math.round(body.getBoundingClientRect().top),h:Math.round(body.getBoundingClientRect().height),scrollH:body.scrollHeight}:null,
    rows, lock:lockEl?lockEl.className+' :: '+lockEl.textContent.trim():null,
    nextLbl:document.querySelector('.steps-next')?.textContent.trim(),
    hitLetter:document.querySelector('.fl-hit')?.getAttribute('data-letter')};
});
console.log(JSON.stringify(dump,null,1));
await br.close(); srv.kill(); process.exit(0);
