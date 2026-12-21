import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9343'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:3,hasTouch:true,isMobile:true});
const cdp=await p.target().createCDPSession();
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9343/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4500);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1400);
await p.evaluate(()=>{ location.hash='#/dars/pre-letters/1'; }); await sleep(3000);
await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
for(let i=0;i<2;i++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(1000); }
const r=await p.evaluate(()=>{ const c=document.querySelector('.gt-canvas').getBoundingClientRect(); return {x:c.x,y:c.y,w:c.width}; });
const g=await p.evaluate(()=>window.__guide||null);
const k=r.w/300, toC=q=>[r.x+q[0]*k, r.y+q[1]*k];
let half=g.slice(0,Math.floor(g.length*0.55));
{ const o=[]; for(let i=1;i<half.length;i++){ const A=half[i-1].p,B=half[i].p; const d=Math.hypot(B[0]-A[0],B[1]-A[1]); const n=Math.max(1,Math.round(d/4)); for(let j=0;j<n;j++) o.push({p:[A[0]+(B[0]-A[0])*j/n, A[1]+(B[1]-A[1])*j/n]}); } o.push({p:half[half.length-1].p}); half=o; }
const a=toC(half[0].p);
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1],id:1}]});
for(const it of half){ const c=toC(it.p); await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:c[0],y:c[1],id:1}]}); await sleep(25); }
await p.screenshot({path:'/downloads/tour/v667-mid.png'});
console.log('MID cov', await p.evaluate(()=>window.__coveredCount||0), 'of', await p.evaluate(()=>(window.__guide||[]).length));
// الآن سحب برّه الحرف تمامًا
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await sleep(200);
const before=await p.evaluate(()=>window.__coveredCount||0);
const ox=r.x+r.w*0.02, oy=r.y+r.h*0.02;
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:ox,y:oy,id:2}]});
for(let i=0;i<12;i++){ await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:ox+i*6,y:oy+i*2,id:2}]}); await sleep(20); }
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await sleep(300);
const after=await p.evaluate(()=>window.__coveredCount||0);
console.log('OUTSIDE before',before,'after',after);
await p.screenshot({path:'/downloads/tour/v667-outside.png'});
await br.close(); srv.kill();
