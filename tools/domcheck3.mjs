/* الدومين v89x: القفل + هندسة الكروت ٣٩٠/٣٦٠ + رسالة الغلط + سكرين */
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='https://hamza.mofawadpro.tech';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage();
p.setDefaultNavigationTimeout(45000);
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
const VER=await p.evaluate(()=>fetch('/version.json?cb='+Date.now()).then(r=>r.json()).then(j=>j.version).catch(()=>null));
console.log('VER '+VER);
try{ await bootGuest(p,BASE); }catch(e){ console.log('BOOT_ERR '+String(e).slice(0,80)); }
await sleep(2500);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}).catch(()=>{});
await sleep(5000);
const st=()=>p.evaluate(()=>({
  head:[...document.querySelectorAll('.step-card')].filter(x=>x.getBoundingClientRect().height>20).map(x=>(x.querySelector('.step-h')||{}).textContent)[0],
  foot:[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent).map(b=>({t:b.textContent.trim().slice(0,12),d:b.disabled,lock:b.classList.contains('is-locked')})),
  lockTxt:document.querySelector('.steps-lock')?document.querySelector('.steps-lock').textContent.trim().slice(0,40):null,
  gameVis:(()=>{const g=document.querySelector('.fl-game'); return !!(g&&g.offsetParent&&g.getBoundingClientRect().height>20);})()
})).catch(()=>null);
console.log('S1 '+JSON.stringify(await st()));
for(let i=0;i<6;i++){
  const s=await st(); if(!s) break;
  if(s.gameVis) break;
  await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent&&!b.disabled); const n=bs.find(b=>/التالي|خلّص|كمّل/.test(b.textContent)); if(n) n.click();}).catch(()=>{});
  await sleep(2600);
}
console.log('S_GAME '+JSON.stringify(await st()));
const geo=await p.evaluate(()=>{
  const g=document.querySelector('.fl-game'), card=g&&g.closest('.step-card'), box=document.querySelector('.fl-cards');
  const R=e=>e?e.getBoundingClientRect():null; const cr=R(card), br2=R(box);
  const cards=[...document.querySelectorAll('.fl-card')].map(c=>{const q=c.getBoundingClientRect(); const pic=c.querySelector('.fl-pic'); const pq=pic?pic.getBoundingClientRect():null; return {card:[Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)], picH:pq?Math.round(pq.height):0, picInside: pq? (pq.top>=q.top-1 && pq.bottom<=q.bottom+1):null};});
  const last=[...document.querySelectorAll('.fl-card')].pop(); const lb=last?last.getBoundingClientRect().bottom:0;
  return {vh:innerHeight, cardBottom:Math.round(cr?cr.bottom:0), boxBottom:Math.round(br2?br2.bottom:0), lastBottom:Math.round(lb), outside:Math.round(Math.max(0, lb-(br2?br2.bottom:0))), cards};
}).catch(e=>({err:String(e).slice(0,80)}));
console.log('GEO390 '+JSON.stringify(geo));
await p.screenshot({path:'/tmp/dom390.png'});
/* غلط: ندوس كارت مش صح ونقرا الرسالة */
const wrong=await p.evaluate(()=>{const cs=[...document.querySelectorAll('.fl-card')]; const c=cs.find(x=>!x.classList.contains('is-solved')); if(!c) return null; const q=c.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2};}).catch(()=>null);
if(wrong){ await p.mouse.click(wrong.x,wrong.y); await sleep(1200); console.log('WRONG_MSG '+JSON.stringify(await p.evaluate(()=>{const t=[...document.querySelectorAll('.fl-msg,.fl-fb,.fl-note,div')].map(e=>e.textContent||'').find(s=>/الصح هو|غلط|حاول/.test(s)); return t?t.replace(/\s+/g,' ').trim().slice(0,90):null;}).catch(()=>null))); }
await p.setViewport({width:360,height:640,isMobile:true,hasTouch:true}); await sleep(1500);
const geo2=await p.evaluate(()=>{const box=document.querySelector('.fl-cards'); const br2=box?box.getBoundingClientRect():null; const cards=[...document.querySelectorAll('.fl-card')].map(c=>{const q=c.getBoundingClientRect(); const pic=c.querySelector('.fl-pic'); const pq=pic?pic.getBoundingClientRect():null; return {h:Math.round(q.height),picH:pq?Math.round(pq.height):0,inside:pq?(pq.top>=q.top-1&&pq.bottom<=q.bottom+1):null};}); const last=[...document.querySelectorAll('.fl-card')].pop(); const lb=last?last.getBoundingClientRect().bottom:0; return {vh:innerHeight,boxBottom:Math.round(br2?br2.bottom:0),lastBottom:Math.round(lb),outside:Math.round(Math.max(0,lb-(br2?br2.bottom:0))),cards};}).catch(e=>({err:String(e).slice(0,60)}));
console.log('GEO360 '+JSON.stringify(geo2));
await p.screenshot({path:'/tmp/dom360.png'});
await br.close(); process.exit(0);
