import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10485';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(4200);
const nx=async()=>{await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent&&!b.disabled); const n=bs.find(b=>/التالي|خلّص|كمّل/.test(b.textContent)); if(n) n.click();}); await sleep(2500);};
await nx(); await nx();
const info=await p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); const q=c.getBoundingClientRect(); const P=(window.__gtPath||[]).map(o=>({x:o.p[0],y:o.p[1],c:o.c})); return {x:q.left,y:q.top,w:q.width,h:q.height,n:P.length,P:P.slice(0,40)};});
console.log('INFO n='+info.n+' rect='+[info.x,info.y,info.w,info.h].map(Math.round).join(','));
if(info.n){
  const pt=info.P[0];
  await p.mouse.move(info.x+pt.x, info.y+pt.y); await p.mouse.down();
  for(const q of info.P){ await p.mouse.move(info.x+q.x, info.y+q.y, {steps:2}); }
  await p.mouse.up(); await sleep(900);
}
console.log('PROG '+await p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); const n=document.querySelector('.steps-foot .steps-next'); return JSON.stringify({p:c.getAttribute('data-progress'),s:c.getAttribute('data-stroke'),d:n.disabled,lock:n.classList.contains('is-locked')});}));
const pos=JSON.parse(await p.evaluate(()=>{const n=document.querySelector('.steps-foot .steps-next'); const q=n.getBoundingClientRect(); return JSON.stringify({x:q.left+q.width/2,y:q.top+q.height/2});}));
await p.mouse.click(pos.x,pos.y); await sleep(2600);
console.log('AFTER '+await p.evaluate(()=>JSON.stringify({head:[...document.querySelectorAll('.step-card')].filter(x=>x.getBoundingClientRect().height>20).map(x=>(x.querySelector('.step-h')||{}).textContent)[0], game:(()=>{const g=document.querySelector('.fl-game'); return !!(g&&g.offsetParent&&g.getBoundingClientRect().height>20);})()})));
await p.screenshot({path:'/tmp/w390b.png'});
await br.close(); srv.kill(); process.exit(0);
