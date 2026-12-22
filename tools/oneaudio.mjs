import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10501';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1200);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage();
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
try{
  await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
  await sleep(2000);
  console.log('PATCH '+await p.evaluate(()=>JSON.stringify({one:!!window.__oneAudio, hasNow:!!window.__audioNow})));
  await p.evaluate(()=>{ window.__testPlay = function(){ const a=new Audio('assets/sfx/ui-click.ogg'); const b=new Audio('assets/sfx/ui-star.ogg'); a.play(); b.play(); return {a:a.paused,b:b.paused,playing:window.__audioPlaying()}; }; });
  const r=await p.evaluate(()=>window.__testPlay());
  console.log('TWO_PLAYS '+JSON.stringify(r));
  await sleep(400);
  const after=await p.evaluate(()=>({playing:window.__audioPlaying(), now:(window.__audioNow()&&window.__audioNow().src||'').split('/').pop(), anyPlaying:[...document.querySelectorAll('audio')].filter(a=>!a.paused).length}));
  console.log('AFTER '+JSON.stringify(after));
  /* اختبار المسار الحقيقي: دوس زرارين بسرعة */
  await p.evaluate(()=>{location.hash='#/dars/pre-col-0';}); await sleep(5000);
  const tap=async(sel)=>{const s=await p.evaluate((s2)=>{const b=[...document.querySelectorAll(s2)].filter(x=>x.offsetParent)[0]; if(!b) return null; const q=b.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2,t:b.textContent.trim().slice(0,12)};}, sel); if(!s) return null; await p.mouse.click(s.x,s.y); return s;};
  const t1=await tap('.btn.teal, .btn.sun, button.btn');
  await sleep(150);
  const t2=await tap('.btn.teal, .btn.sun, button.btn');
  await sleep(600);
  const live=await p.evaluate(()=>({playing:window.__audioPlaying(), anyPlaying:[...document.querySelectorAll('audio')].filter(a=>!a.paused).length}));
  console.log('REAL '+JSON.stringify({t1,t2,live}));
}catch(e){ console.log('ERR '+String(e).slice(0,140)); }
srv.kill(); await br.close(); process.exit(0);
