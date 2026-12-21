import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9331'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,hasTouch:true,isMobile:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,200)));
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9331/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1500);
await p.evaluate(()=>{ location.hash='#/dars/pre-letters/0'; }); await sleep(3200);
await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(700);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(1800);
console.log('DBG', JSON.stringify(await p.evaluate(()=>window.__inkDbg||null)));
console.log('TI', await p.evaluate(()=>!!window.TraceInk));
const box=await p.evaluate(()=>{ const cv=document.querySelector('.gt-canvas'); const r=cv.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; });
const S=box.w; const map=q=>[box.x+(q[0]/100)*S, box.y+(q[1]/100)*S];
const segs=await p.evaluate(()=>{ const s=(window.LT_STROKES||{})['أ']||[]; return s; });
for(const seg of segs){ const a=map(seg[0]); await p.mouse.move(a[0],a[1]); await p.mouse.down();
  for(const q of seg){ const m=map(q); await p.mouse.move(m[0],m[1]); }
  await p.mouse.up(); await sleep(300); }
await sleep(800);
console.log('V', JSON.stringify(await p.evaluate(()=>window.__inkDbg||null)));
console.log('HASH', await p.evaluate(()=>location.hash));
await br.close(); srv.kill();
