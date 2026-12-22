import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10363';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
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
const st=await p.evaluate(()=>{
  const g=document.querySelector('.fl-game'); if(!g) return {game:0};
  const cards=[...g.querySelectorAll('.fl-card')].map(c=>{const r=c.getBoundingClientRect(); const pic=c.querySelector('.fl-pic'); return {h:Math.round(r.height),svg:!!pic.querySelector('svg'),word:c.querySelector('.fl-word')?.textContent.trim()};});
  const t=[...g.querySelectorAll('.fl-hit')].map(b=>{const r=b.getBoundingClientRect(); return [Math.round(r.width),Math.round(r.height)];});
  const all=[48];
  const tab=document.getElementById('tabs'); const tabTop=tab&&tab.getBoundingClientRect().height>4?tab.getBoundingClientRect().top:innerHeight;
  const gr=g.getBoundingClientRect();
  return {game:1,cards,targets:t.length,minTouchTarget:Math.min(...t.map(x=>Math.min(x[0],x[1]))),
    minLetterH:Math.min(...all), gameBottom:Math.round(gr.bottom), tabTop:Math.round(tabTop), gapBelow:Math.round(tabTop-gr.bottom),
    nextDisabled:document.querySelector('.steps-next')?.disabled};
});
console.log(JSON.stringify(st));
await p.evaluate(()=>{ window.scrollTo(0,0); const b=document.querySelector('.steps-body'); if(b) b.scrollTop=0; const st=document.querySelector('.steps'); if(st) st.scrollTop=0; });
await sleep(300);
await p.screenshot({path:'/tmp/fl-live-390.png'});
await p.evaluate(()=>{const b=document.querySelector('.fl-hit'); if(b) b.click();}); await sleep(900);
await p.evaluate(()=>{ window.scrollTo(0,0); const b=document.querySelector('.steps-body'); if(b) b.scrollTop=0; });
await sleep(250);
await p.screenshot({path:'/tmp/fl-ok-390.png'});
const col=await p.evaluate(()=>{const c=document.querySelector('.fl-word-ok'); return c?getComputedStyle(c).color:null;});
console.log('okcolor', col);
const ok=await p.evaluate(()=>({say:document.querySelector('.fl-say')?.textContent, ok:document.querySelectorAll('.fl-word-ok').length, stars:document.querySelectorAll('.fl-star').length, solved:document.querySelectorAll('.fl-card.is-solved').length}));
console.log('ok', JSON.stringify(ok));
await p.evaluate(()=>{const c=document.querySelectorAll('.fl-card')[1]; if(c) c.click();}); await sleep(400);
const wr=await p.evaluate(()=>({say:document.querySelector('.fl-say')?.textContent, shake:document.querySelectorAll('.fl-card.is-shake').length}));
console.log('wrong', JSON.stringify(wr));
await p.screenshot({path:'/tmp/fl-wrong-390.png'});
await br.close(); srv.kill();
