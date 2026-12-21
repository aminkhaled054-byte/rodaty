import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9336'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,hasTouch:true,isMobile:true});
const cdp=await p.target().createCDPSession();
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9336/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4800);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1500);
await p.evaluate(()=>{ location.hash='#/dars/pre-letters/0'; }); await sleep(3200);
await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
for(let i=0;i<2;i++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(1200); }
const info=await p.evaluate(()=>{
  const cv=document.querySelector('.gt-canvas'); if(!cv) return {cv:false};
  const r=cv.getBoundingClientRect(); const cx=r.x+r.width/2, cy=r.y+r.height*0.55;
  const el=document.elementFromPoint(cx,cy);
  return { cv:true, rect:{x:r.x,y:r.y,w:r.width,h:r.height},
    topEl: el ? (el.tagName+'.'+(el.className||'')) : null,
    sameAsCanvas: el===cv, touchAction: getComputedStyle(cv).touchAction,
    dots: window.__dotCount||0 };
});
console.log('INFO', JSON.stringify(info));
const r=info.rect, x=r.x+r.w/2, y0=r.y+r.h*0.30, y1=r.y+r.h*0.70;
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:y0,id:1}]});
for(let i=1;i<=10;i++){ await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y0+(y1-y0)*i/10,id:1}]}); await sleep(25); }
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await sleep(500);
console.log('TOUCH', JSON.stringify(await p.evaluate(()=>window.__touch||null)));
console.log('VERDICT', JSON.stringify(await p.evaluate(()=>window.__inkVerdict||null)).slice(0,160));
await br.close(); srv.kill();
