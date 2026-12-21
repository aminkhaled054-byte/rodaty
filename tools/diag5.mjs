import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9358'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(600);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,hasTouch:true,isMobile:true});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9358/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(900);
for (const i of [28,29,30,31,32]) {
  await p.evaluate(k=>{ location.hash='#/dars/kg1-ar-letters/'+k; }, i); await sleep(2000);
  await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
  for(let k=0;k<2;k++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(900); }
  await sleep(1500);
  const st=await p.evaluate(()=>({
    ls:(window.__lsKeys||[])[0]||'', gch:window.__gch||'', src:window.__guideSrc||'', n:(window.__guide||[]).length,
    canvas:!!document.querySelector('.gt-canvas'),
    hasKey: !!(window.STROKES && window.STROKES[window.__gch||'']),
    keys:(window.STROKES?Object.keys(window.STROKES).length:0),
    extra: window.__kg1ExtraApplied||0
  }));
  console.log(i, JSON.stringify(st));
}
await br.close(); srv.kill();
