import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9323'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9323/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1500);
await p.evaluate(()=>{ location.hash='#/bridge/pre-let-1'; }); await sleep(900);
await p.evaluate(()=>{ const b=document.querySelector('.br-btn.play'); if(b)b.click(); });
await sleep(1600);
// الجولة ١: دوّس الصح عشان نوصل لجولة الصور
const r1=await p.evaluate(()=>{ const g=document.querySelector('.br-game'); const t=(g.innerText||'').replace(/\s+/g,' ');
  const m=/فين حرف «(.+?)»/.exec(t); const w=m?m[1]:null;
  const bs=[...g.querySelectorAll('button')].filter(x=>x.offsetParent);
  const btn=w?bs.find(x=>(x.textContent||'').trim()===w):null; if(btn)btn.click();
  return {want:w, opts:bs.map(x=>(x.textContent||'').trim().slice(0,6))}; });
console.log('R1 '+JSON.stringify(r1).slice(0,200));
await sleep(2200);
const r2=await p.evaluate(()=>{ const g=document.querySelector('.br-game');
  return { txt:(g.innerText||'').replace(/\s+/g,' ').slice(0,120),
    html:[...g.querySelectorAll('button')].filter(x=>x.offsetParent).map(x=>x.outerHTML.slice(0,220)) }; });
console.log('R2 '+JSON.stringify(r2).slice(0,1200));
await br.close(); srv.kill();
