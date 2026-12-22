/* الدومين: القفل + حدود الكروت على ٣٩٠ و٣٦٠ */
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='https://hamza.mofawadpro.tech';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
const ver=await p.evaluate(()=>fetch('/version.json?cb='+Date.now()).then(r=>r.json()).then(j=>j.version)).catch(()=>null);
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(3600);
await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
await sleep(8500);
for(let i=0;i<6;i++){
  let vis=false; try{ vis=await p.evaluate(()=>{const g=document.querySelector('.fl-game'); return !!(g&&g.offsetParent&&g.getBoundingClientRect().height>20);}); }catch(e){}
  if(vis) break;
  try{ await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); }catch(e){}
  await sleep(1300);
  let cv=null; try{ cv=await p.evaluate(()=>{const c=[...document.querySelectorAll('.gt-canvas')].find(x=>x.offsetParent); if(!c) return null; const r0=c.getBoundingClientRect(); window.scrollTo(0,Math.max(0,r0.top+window.scrollY-140)); const r=c.getBoundingClientRect(); return {x:r.x,y:Math.max(60,r.y),w:r.width,h:Math.min(r.height,innerHeight-200)};}); }catch(e){}
  if(cv){ try{ await p.mouse.move(cv.x+8,cv.y+8); await p.mouse.down();
    for(let y=cv.y+8;y<cv.y+cv.h-8;y+=7){ for(let x=cv.x+8;x<cv.x+cv.w-8;x+=7){await p.mouse.move(x,y);} for(let x=cv.x+cv.w-8;x>cv.x+8;x-=7){await p.mouse.move(x,y);} }
    await p.mouse.up(); }catch(eM){} await sleep(900); }
}
console.log('VER '+ver);
const geo=async(tag)=>p.evaluate((t)=>{
  const g=document.querySelector('.fl-game'), card=g&&g.closest('.step-card'), cb=document.querySelector('.fl-cards');
  const R=e=>e?e.getBoundingClientRect():null; const cr=R(card), br2=R(cb);
  const cards=[...document.querySelectorAll('.fl-card')].map(c=>{const q=c.getBoundingClientRect();const pic=c.querySelector('.fl-pic');const pq=pic?pic.getBoundingClientRect():null;return {h:Math.round(q.height),pic:pq?Math.round(pq.height):0,over:pq?Math.round(Math.max(0,pq.bottom-q.bottom,q.top-pq.top)):0};});
  const last=document.querySelectorAll('.fl-card'); const lb=last.length?last[last.length-1].getBoundingClientRect().bottom:0;
  return {tag:t, vh:innerHeight, gameBottom:Math.round(R(g)?R(g).bottom:0), boxBottom:Math.round(br2?br2.bottom:0), lastCardBottom:Math.round(lb), outsideBox:Math.round(Math.max(0,lb-(br2?br2.bottom:0))), cards};
}, tag);
console.log('GEO '+JSON.stringify(await geo('390x844')));
await p.screenshot({path:'/tmp/dom390-before.png'});
const foot=await p.evaluate(()=>[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].map(x=>({t:x.textContent.trim().slice(0,16),d:x.disabled,cls:x.className.slice(0,34)})));
const h0=await p.evaluate(()=>location.hash);
let clicked=true; try{ await p.evaluate(()=>{const b=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].find(x=>/خلّص|التالي|كمّل/.test(x.textContent)); if(b) b.click();}); }catch(e){ clicked=false; }
await sleep(1200);
let h1=null; try{ h1=await p.evaluate(()=>location.hash); }catch(e){ h1='ctx-lost'; }
console.log('LOCK '+JSON.stringify({foot, before:h0, after:h1, ctxAlive:clicked}));
// غلط: دوسة على كارت مشتّت
let wrong=null; try{ await p.evaluate(()=>{const c=document.querySelectorAll('.fl-card')[1]; if(c) c.click();}); await sleep(600); wrong=await p.evaluate(()=>document.querySelector('.fl-say')?.textContent.trim()); }catch(e){}
console.log('WRONG '+JSON.stringify(wrong));
await p.setViewport({width:390,height:640,isMobile:true,hasTouch:true}); await sleep(1500);
console.log('GEO '+JSON.stringify(await geo('390x640')));
await p.screenshot({path:'/tmp/dom640.png'});
await br.close(); process.exit(0);
