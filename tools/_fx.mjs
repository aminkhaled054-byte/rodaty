import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9095, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:791,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3200);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(700);}
await page.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/11';}); await sleep(3400);
await page.evaluate(()=>{try{window.__lessonSteps.__show(3);}catch(e){}}); await sleep(2000);
const m=await page.evaluate(()=>{
  const card=document.querySelector('.step-card.step-pos'); const cr=card.getBoundingClientRect();
  const foot=document.querySelector('.steps-foot'); const fr=foot?foot.getBoundingClientRect():null;
  const game=document.querySelector('.fl-game');
  let last=0; [...card.querySelectorAll('*')].forEach(e=>{const b=e.getBoundingClientRect(); if(b.height>2&&b.width>2&&b.bottom>last&&b.bottom<=cr.bottom+2) last=b.bottom;});
  return {cardH:Math.round(cr.height), empty:Math.round(cr.bottom-last), emptyPct:Math.round(100*(cr.bottom-last)/cr.height),
    cardBottom:Math.round(cr.bottom), footTop:fr?Math.round(fr.top):null, gameH:game?Math.round(game.getBoundingClientRect().height):null,
    scrollH:document.documentElement.scrollHeight, vh:window.innerHeight};
});
console.log('M', JSON.stringify(m));
await page.screenshot({path:'/downloads/s4-fixed.png'});
await page.evaluate(()=>{const g=document.querySelector('.fl-card'); if(g) g.click();});
await sleep(900);
await page.screenshot({path:'/downloads/s4-fixed-solved.png'});
await br.close(); srv.kill();
