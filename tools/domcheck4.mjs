/* الدومين: تتبّع حقيقي بمسار __gtPath + قفل + هندسة + رسالة الغلط + سكرين */
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='https://hamza.mofawadpro.tech';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); p.setDefaultNavigationTimeout(45000);
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
console.log('VER '+await p.evaluate(()=>fetch('/version.json?cb='+Date.now()).then(r=>r.json()).then(j=>j.version).catch(()=>null)));
try{ await bootGuest(p,BASE); }catch(e){ console.log('BOOTERR '+String(e).slice(0,60)); }
await sleep(2500);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}).catch(()=>{}); await sleep(5200);
const head=()=>p.evaluate(()=>[...document.querySelectorAll('.step-card')].filter(x=>x.getBoundingClientRect().height>20).map(x=>(x.querySelector('.step-h')||{}).textContent)[0]).catch(()=>'ERR');
const clickNext=async()=>{const s=await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height>6); const n=bs.find(b=>/التالي|خلّص|كمّل/.test(b.textContent)); if(!n) return null; const q=n.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2,d:n.disabled,lock:n.classList.contains('is-locked'),t:n.textContent.trim()};}).catch(()=>null); if(!s) return null; await p.mouse.click(s.x,s.y); await sleep(2500); return s;};
console.log('S1 '+await head());
console.log('N1 '+JSON.stringify(await clickNext())); console.log('H2 '+await head());
console.log('N2 '+JSON.stringify(await clickNext())); console.log('H3 '+await head());
/* مسار التتبّع الحقيقي */
const info=await p.evaluate(()=>{const c=document.querySelector('.gt-canvas')||document.querySelector('.tp-canvas'); if(!c) return null; const q=c.getBoundingClientRect(); const P=(window.__gtPath||[]).map(o=>({x:o.p[0],y:o.p[1]})); return {x:q.left,y:q.top,w:q.width,h:q.height,n:P.length,P};}).catch(()=>null);
console.log('PATH '+JSON.stringify(info&&{n:info.n,rect:[info.x,info.y,info.w,info.h].map(Math.round)}));
if(info&&info.n){
  const pt=info.P[0];
  await p.mouse.move(info.x+pt.x, info.y+pt.y); await p.mouse.down();
  for(const q of info.P){ await p.mouse.move(info.x+q.x, info.y+q.y, {steps:3}); }
  await p.mouse.up(); await sleep(1200);
}
const t0=Date.now();
const prog=await p.evaluate(()=>{const c=document.querySelector('.gt-canvas')||document.querySelector('.tp-canvas'); const n=document.querySelector('.steps-foot .steps-next'); return {p:c&&c.getAttribute('data-progress'),s:c&&c.getAttribute('data-stroke'),d:n&&n.disabled,lock:n&&n.classList.contains('is-locked')};}).catch(e=>({err:String(e).slice(0,40)}));
console.log('PROG '+JSON.stringify(prog)+' respMs='+(Date.now()-t0));
console.log('N3 '+JSON.stringify(await clickNext())); console.log('H4 '+await head());
console.log('GAMEVIS '+await p.evaluate(()=>{const g=document.querySelector('.fl-game'); return !!(g&&g.offsetParent&&g.getBoundingClientRect().height>20);}).catch(()=>'ERR'));
await p.screenshot({path:'/tmp/d4-390.png'});
await br.close(); process.exit(0);
