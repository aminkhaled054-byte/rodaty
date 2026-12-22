/* القفل وفتحه: بنختار الكارت الصح بالكلمة من الـDOM وندوس عليه */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10465';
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
console.log('CARDS '+JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('.fl-card')].map(c=>({w:c.getAttribute('data-word'), t:c.textContent.trim().slice(0,10), solved:c.classList.contains('is-solved')})))));
const ans=await p.evaluate(()=>{const b=window.WORD_BANK; const L=(window.App&&App.state&&App.state.letter)||'أ'; return null;});
const pick=await p.evaluate(()=>{
  const cards=[...document.querySelectorAll('.fl-card')];
  /* الكارت الصح: اللي عنده .is-right أو اللي كلمته في البنك كإجابة للحرف الحالي */
  const w=(window.__flAnswer||null);
  return {w, cards:cards.length};
});
const tryClick=async(i)=>{const c=await p.evaluate((k)=>{const cs=[...document.querySelectorAll('.fl-card')]; const b=cs[k]; if(!b) return null; const q=b.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2,w:b.getAttribute('data-word')};},i); if(!c) return null; await p.mouse.click(c.x,c.y); await sleep(1400); return c;};
const foot=()=>p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')]; return {solved:!!document.querySelector('.fl-card.is-solved'), btns:bs.map(b=>({t:b.textContent.trim().slice(0,12),d:b.disabled,lock:b.classList.contains('is-locked')}))};});
const n=await p.evaluate(()=>document.querySelectorAll('.fl-card').length);
for(let k=0;k<n;k++){ const c=await tryClick(k); const st=await foot(); console.log('TAP'+(k+1)+' w='+(c&&c.w)+' -> '+JSON.stringify(st)); if(st.solved) break; }
await p.screenshot({path:'/tmp/lock390b.png'});
await br.close(); srv.kill(); process.exit(0);
