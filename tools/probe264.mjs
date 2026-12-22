/* الدليل الصح على القفل: زرار «خلّص الدرس» جوه خطوة اللعبة — قبل وبعد الحل */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10463';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(4200);
const foot=()=>p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')]; const solved=!!document.querySelector('.fl-card.is-solved'); return {solved, btns:bs.map(b=>({t:b.textContent.trim().slice(0,14), d:b.disabled, lock:b.classList.contains('is-locked')}))};});
console.log('FOOT_BEFORE '+JSON.stringify(await foot()));
/* نعدّي الخطوات لحد اللعبة: دوس التالي كل مرة */
for(let i=0;i<6;i++){
  const s=await p.evaluate(()=>{const n=document.querySelector('.steps-foot .steps-next'); if(!n||n.offsetParent===null) return null; const q=n.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2};});
  if(!s) break; await p.mouse.click(s.x,s.y); await sleep(2600);
}
const f1=await foot();
console.log('FOOT_IN_GAME '+JSON.stringify(f1));
if(f1.solved===false){
  const hit=await p.evaluate(()=>{const cs=[...document.querySelectorAll('.fl-card')]; if(!cs.length) return null; const q=cs[0].getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2,n:cs.length};});
  if(hit){ for(let k=0;k<hit.n;k++){ const c=await p.evaluate((i)=>{const cs=[...document.querySelectorAll('.fl-card')]; const b=cs[i]; if(!b) return null; const q=b.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2};},k); if(c){await p.mouse.click(c.x,c.y); await sleep(1200);} if((await foot()).solved) break; } }
  await sleep(1200);
  console.log('FOOT_AFTER_SOLVE '+JSON.stringify(await foot()));
}
await p.screenshot({path:'/tmp/lock390.png'});
await br.close(); srv.kill(); process.exit(0);
