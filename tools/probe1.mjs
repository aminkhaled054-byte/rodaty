import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9340'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,hasTouch:true,isMobile:true});
const cdp=await p.target().createCDPSession();
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9340/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4200);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1200);
await p.evaluate(()=>{ location.hash='#/dars/pre-letters/1'; }); await sleep(3000);
await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
for(let i=0;i<2;i++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(1000); }
const info=await p.evaluate(()=>{ const c=document.querySelector('.gt-canvas'); const r=c?c.getBoundingClientRect():null;
  return { rect: r?{x:r.x,y:r.y,w:r.width,h:r.height}:null, guide:(window.__guide||[]).length,
    g0: window.__guide&&window.__guide[0]?window.__guide[0].p:null, gl: window.__guide&&window.__guide.length?window.__guide[window.__guide.length-1].p:null,
    dots: window.__dotCount||0, txt: document.body.innerText.slice(0,120).replace(/\n/g,' | ') }; });
console.log('INFO', JSON.stringify(info).slice(0,400));
if(info.rect&&info.guide){
  const k=info.rect.w/300, toC=q=>[info.rect.x+q[0]*k, info.rect.y+q[1]*k];
  const a=toC(info.g0);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1],id:1}]});
  for(const it of await p.evaluate(()=>window.__guide)){ const c=toC(it.p); await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:c[0],y:c[1],id:1}]}); await sleep(20); }
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await sleep(400);
}
console.log('AFTER', JSON.stringify(await p.evaluate(()=>({touch:window.__touch, covered:window.__coveredCount||0, trail:window.__trail||0}))));
await br.close(); srv.kill();
