import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9356'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(600);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,hasTouch:true,isMobile:true});
const cdp=await p.target().createCDPSession();
await p.evaluateOnNewDocument(()=>{ window.__vib=[]; navigator.vibrate=function(x){ window.__vib.push(x); return true; }; window.__pops=0; window.__ends=0;
  try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9356/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{ if(window.Sound&&Sound.sfx){ var d=Sound.sfx.popDot, e=Sound.sfx.popEnd; Sound.sfx.popDot=function(){window.__pops++;}; Sound.sfx.popEnd=function(){window.__ends++;}; } });
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(800);
await p.evaluate(k=>{ location.hash='#/dars/pre-letters/'+k; }, process.env.IDX||'1'); await sleep(1900);
await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
for(let k=0;k<2;k++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(700); }
const r=await p.evaluate(()=>{ const c=document.querySelector('.gt-canvas'); const q=c.getBoundingClientRect(); return {x:q.x,y:q.y}; });
const g=await p.evaluate(()=>window.__guide||[]);
let pts=g.map(o=>o.p), path=[];
for(let k=1;k<pts.length;k++){ const P=pts[k-1],Q=pts[k]; const d=Math.hypot(Q[0]-P[0],Q[1]-P[1]); const n=Math.max(1,Math.round(d/4)); for(let j=0;j<n;j++) path.push([P[0]+(Q[0]-P[0])*j/n, P[1]+(Q[1]-P[1])*j/n]); }
path.push(pts[pts.length-1]);
const a=[r.x+path[0][0], r.y+path[0][1]];
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1],id:1}]});
for(const it of path){ await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:r.x+it[0],y:r.y+it[1],id:1}]}); await sleep(12); }
await sleep(300);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,.steps-next,.btn')].filter(x=>x.offsetParent&&!x.disabled); const t=b.find(x=>/كمّل|خلّص|تم|التالي/.test(x.textContent||'')); if(t)t.click(); });
await sleep(700);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,.steps-next,.btn')].filter(x=>x.offsetParent&&!x.disabled); const t=b.find(x=>/كمّل|خلّص|التالي/.test(x.textContent||'')); if(t)t.click(); });
await sleep(700);
const v=await p.evaluate(()=>({n:window.__vib.length, six:window.__vib.filter(x=>x===6).length, arr:window.__vib.filter(x=>Array.isArray(x)).map(x=>x.join(',')), letter:window.__vib.filter(x=>Array.isArray(x)&&x.join(',')==='25,40,25').length, cov:window.__coveredCount||0}));
console.log('VIB', JSON.stringify(v), 'pops', await p.evaluate(()=>window.__pops), 'ends', await p.evaluate(()=>window.__ends), 'won', await p.evaluate(()=>{var w=document.querySelector('.gt-card'); return w?w.classList.contains('gt-won'):null;}));
await br.close(); srv.kill();
