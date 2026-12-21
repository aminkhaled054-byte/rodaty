import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9341'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:3,hasTouch:true,isMobile:true});
const cdp=await p.target().createCDPSession();
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9341/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1400);
await p.evaluate(()=>{ location.hash='#/dars/pre-letters/1'; }); await sleep(3200);
await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
for(let i=0;i<2;i++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(1100); }
const r=await p.evaluate(()=>{ const c=document.querySelector('.gt-canvas').getBoundingClientRect(); return {x:c.x,y:c.y,w:c.width}; });
const g=await p.evaluate(()=>window.__guide||null);
if(g){ const k=r.w/300, toC=q=>[r.x+q[0]*k, r.y+q[1]*k]; const a=toC(g[0].p);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1],id:1}]});
  for(const it of g.slice(0,Math.floor(g.length*0.6))){ const c=toC(it.p); await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:c[0],y:c[1],id:1}]}); await sleep(22); }
  await p.screenshot({path:'/downloads/tour/v666-beh.png'});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
}
console.log('GUIDE', g?g.length:0, 'COV', await p.evaluate(()=>window.__coveredCount||0));
await br.close(); srv.kill();
