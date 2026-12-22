import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10497';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1200);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage();
await p.setViewport({width:360,height:640,isMobile:true,hasTouch:true});
const st=()=>p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); const n=document.querySelector('.steps-foot .steps-next'); return {p:c?c.getAttribute('data-progress'):null,d:n?n.disabled:null,lock:n?n.classList.contains('is-locked'):null,head:[...document.querySelectorAll('.step-card')].filter(x=>x.getBoundingClientRect().height>20).map(x=>(x.querySelector('.step-h')||{}).textContent)[0]};}).catch(e=>({err:1}));
try {
  await bootGuest(p,BASE); await sleep(1200);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(4200);
  for(let i=0;i<2;i++){ await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent&&!b.disabled); const n=bs.find(b=>/التالي/.test(b.textContent)); if(n) n.click();}); await sleep(2300); }
  console.log('SHAPE '+JSON.stringify(await p.evaluate(()=>{const g=window.__gtPath; return {t:typeof g, arr:Array.isArray(g), keys:g&&typeof g==='object'?Object.keys(g).slice(0,6):null, len:g&&g.length, sample:(()=>{try{return JSON.stringify(Array.isArray(g)?g[0]:g).slice(0,90);}catch(e){return 'x';}})()};})));
  const info=await p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); if(!c) return {n:0}; const q=c.getBoundingClientRect(); const raw=(typeof window.__gtPath==='function')?window.__gtPath():window.__gtPath; const P=[]; if(Array.isArray(raw)) raw.forEach(o=>{ if(o&&o.p) P.push({x:o.p[0],y:o.p[1]}); }); return {x:q.left,y:q.top,n:P.length,P};});
  console.log('INFO '+JSON.stringify({n:info.n}));
  if(info.n>4){
    const half=Math.floor(info.n*0.5);
    await p.mouse.move(info.x+info.P[0].x, info.y+info.P[0].y); await p.mouse.down();
    for(let i=0;i<half;i++) await p.mouse.move(info.x+info.P[i].x, info.y+info.P[i].y, {steps:2});
    await p.mouse.up(); await sleep(1000);
    console.log('AT50 '+JSON.stringify(await st()));
    await p.mouse.move(info.x+info.P[half].x, info.y+info.P[half].y); await p.mouse.down();
    for(let i=half;i<info.n;i++) await p.mouse.move(info.x+info.P[i].x, info.y+info.P[i].y, {steps:2});
    await p.mouse.up(); await sleep(1400);
    console.log('AT95 '+JSON.stringify(await st()));
  }
} catch(e){ console.log('ERR '+String(e).slice(0,140)); }
srv.kill(); await br.close(); process.exit(0);
