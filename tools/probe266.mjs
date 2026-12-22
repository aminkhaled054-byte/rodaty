import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10467';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(4200);
for(let i=0;i<6;i++){
  const s=await p.evaluate(()=>{const n=document.querySelector('.steps-foot .steps-next'); if(!n||n.offsetParent===null||n.disabled) return null; const q=n.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2};});
  if(!s) break; await p.mouse.click(s.x,s.y); await sleep(2600);
}
console.log('GEO '+JSON.stringify(await p.evaluate(()=>{
  const out=[];
  document.querySelectorAll('.fl-card').forEach(c=>{const q=c.getBoundingClientRect(); const cx=q.left+q.width/2, cy=q.top+q.height/2; const el=document.elementFromPoint(cx,cy); out.push({t:c.textContent.trim().slice(0,8), r:[Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)], hit: el? (el.className||el.tagName).toString().slice(0,40):null, inside: el? !!el.closest('.fl-card'):false});});
  return {vh:innerHeight, scrollY, cards:out};
})));
/* دوس بنسبة من الشاشة: بنسكرول الكارت لمكانه الأول */
const tapByEl=async(i)=>{const c=await p.evaluate((k)=>{const b=[...document.querySelectorAll('.fl-card')][k]; if(!b) return null; b.scrollIntoView({block:'center'}); const q=b.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2,t:b.textContent.trim()};},i); if(!c) return null; await sleep(400); await p.mouse.click(c.x,c.y); await sleep(1500); return c;};
const st=()=>p.evaluate(()=>({solved:!!document.querySelector('.fl-card.is-solved'), wrong:document.querySelectorAll('.fl-card.is-wrong').length, cls:[...document.querySelectorAll('.fl-card')].map(c=>c.className), foot:(()=>{const b=document.querySelector('.steps-foot .steps-next'); return b?{d:b.disabled,lock:b.classList.contains('is-locked')}:null;})()}));
for(let k=0;k<3;k++){ const c=await tapByEl(k); console.log('TAP'+(k+1)+' '+(c&&c.t)+' -> '+JSON.stringify(await st())); if((await st()).solved) break; }
await p.screenshot({path:'/tmp/lock390c.png'});
await br.close(); srv.kill(); process.exit(0);
