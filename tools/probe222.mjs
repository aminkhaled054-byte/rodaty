import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10355';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const [W,H] of [[390,844],[1024,768]]) {
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  await bootGuest(p,BASE); await sleep(1400);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(3000);
  await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide, .step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
  await sleep(9000);
  for (let i=0;i<3;i++){
    const done=await p.evaluate(()=>!!document.querySelector('.fl-game'));
    if(done) break;
    await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();});
    await sleep(1500);
    const cv=await p.evaluate(()=>{const c=[...document.querySelectorAll('.gt-canvas')].find(x=>x.offsetParent); return c?{x:c.getBoundingClientRect().x,y:c.getBoundingClientRect().y,w:c.getBoundingClientRect().width,h:c.getBoundingClientRect().height}:null;});
    if(cv){ await p.mouse.move(cv.x+10,cv.y+10); await p.mouse.down();
      for(let y=cv.y+10;y<cv.y+cv.h-10;y+=7){ for(let x=cv.x+10;x<cv.x+cv.w-10;x+=7){await p.mouse.move(x,y);} for(let x=cv.x+cv.w-10;x>cv.x+10;x-=7){await p.mouse.move(x,y);} }
      await p.mouse.up(); await sleep(1000);
      await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); await sleep(1500);
    }
  }
  const st=await p.evaluate(()=>{
    const g=document.querySelector('.fl-game'); if(!g) return {game:0};
    const cards=[...g.querySelectorAll('.fl-card')].map(c=>{const r=c.getBoundingClientRect(); return {h:Math.round(r.height), pic:c.querySelector('.fl-pic')?.textContent.trim(), word:c.querySelector('.fl-word')?.textContent.trim()};});
    const ls=[...g.querySelectorAll('.fl-l')].map(b=>{const r=b.getBoundingClientRect(); return [b.textContent.trim(), Math.round(r.width), Math.round(r.height), b.classList.contains('is-t')];});
    const next=document.querySelector('.steps-next');
    return {game:1, cards, minTouch:Math.min(...ls.filter(x=>x[3]).map(x=>Math.min(x[1],x[2]))), targets:ls.filter(x=>x[3]).length, nextDisabled:next?next.disabled:null};
  });
  console.log(`${W}x${H}`, JSON.stringify(st));
  await p.screenshot({path:`/tmp/fl-${W}.png`});
  // دوسة صح
  await p.evaluate(()=>{const b=document.querySelector('.fl-l.is-t'); if(b) b.click();}); await sleep(700);
  await p.screenshot({path:`/tmp/fl-ok-${W}.png`});
  // دوسة غلط
  await p.evaluate(()=>{const c=document.querySelectorAll('.fl-card')[1]||document.querySelector('.fl-card'); const b=[...c.querySelectorAll('.fl-l')].find(x=>!x.classList.contains('is-t')); if(b) b.click();}); await sleep(500);
  const wrong=await p.evaluate(()=>({say:document.querySelector('.fl-say')?.textContent, shake:document.querySelectorAll('.fl-card.is-shake').length}));
  console.log(`${W}x${H} wrong`, JSON.stringify(wrong));
  await p.screenshot({path:`/tmp/fl-wrong-${W}.png`});
  await p.close();
}
await br.close(); srv.kill();
