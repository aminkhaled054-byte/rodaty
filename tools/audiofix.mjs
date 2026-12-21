import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9308'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{
  try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){}
  window.__log=[];
  const P=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){ const self=this; const src=String(self.currentSrc||self.src||'').split('/').pop();
    window.__log.push({t:Math.round(performance.now()),e:'play',src});
    self.addEventListener('pause',()=>{ if(!self.ended) window.__log.push({t:Math.round(performance.now()),e:'pause',src,ct:+self.currentTime.toFixed(2)}); });
    self.addEventListener('ended',()=>window.__log.push({t:Math.round(performance.now()),e:'ended',src,ct:+self.currentTime.toFixed(2)}));
    return P.apply(this,arguments); };
});
await p.goto('http://127.0.0.1:9308/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(2000);
await p.evaluate(()=>{ try{App.go('#/dars/pre-letters/0');}catch(e){} }); await sleep(6000);
const lesson=await p.evaluate(()=>window.__log.filter(x=>/pre-let-0|letter-alef/.test(x.src)));
console.log('LESSON '+JSON.stringify(lesson));
// زمن أول مدح
const pra=await p.evaluate(async ()=>{
  const t0=Math.round(performance.now()); window.__log.length=0; window.__t0=t0;
  try { if (window.Praise && Praise.show) Praise.show(); } catch(e) {}
  await new Promise(r=>setTimeout(r,4000));
  const first=window.__log.find(x=>/praise/.test(x.src));
  return { latency_ms: first? Math.round(first.t-window.__t0): null, src:first?first.src:null };
});
console.log('PRAISE '+JSON.stringify(pra).slice(0,300));
console.log('VER '+await p.evaluate(()=>document.querySelector('#app-ver-tag')?'tag':'notag'));
await br.close(); srv.kill();
