import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10011';
const BASE=process.env.BASE || `http://127.0.0.1:${PORT}`;
let srv=null;
if(!process.env.BASE){ srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700); }
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});

// ---- step 3 at three sizes ----
for (const [W,H] of [[390,844],[768,1024],[1440,900]]) {
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  await bootGuest(p,BASE);
  await p.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await sleep(3500);
  await p.evaluate(()=>{try{window.__lessonSteps.__show(2)}catch(e){}}); await sleep(2000);
  const path=await p.evaluate(()=>window.__gtPath?window.__gtPath():null);
  const mid=await p.evaluate(()=>window.__gtState?window.__gtState():null);
  if(path){
    const from=Math.round(path.length*0.45);           // سحبة تبدأ من نص العمود (شكوى ١٤٤٠)
    await p.touchscreen.touchStart(path[from][0],path[from][1]);
    for(const q of path.slice(from)) await p.touchscreen.touchMove(q[0],q[1]);
    await p.touchscreen.touchEnd(); await sleep(500);
  }
  const after=await p.evaluate(()=>window.__gtState?window.__gtState():null);
  const nxt=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent));return b?{disabled:b.disabled}:null});
  console.log(`STEP3 ${W} mid-start@${Math.round((path||[]).length*0.45)} prog=${after&&after.prog} next=${nxt&&!nxt.disabled?'ENABLED':'locked'} S=${after&&after.S} dots=${after&&after.dots}`);
  if(W===390) await p.screenshot({path:'/tmp/final-step3-390.png'});
  if(W===768) await p.screenshot({path:'/tmp/final-step3-768.png'});
  if(W===1440) await p.screenshot({path:'/tmp/final-step3-1440.png'});
  await p.close();
}

// ---- name question: are name-* clips loaded before the wrong click? ----
{
  const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  await bootGuest(p,BASE); await sleep(1500);
  await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(4000);
  const click=async(re)=>{ await p.evaluate((src)=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>new RegExp(src).test(x.textContent)); if(b) b.click();},re); await sleep(2200); };
  await click('أَسَد'); await click('في الأول');
  const q=await p.evaluate(()=>(document.querySelector('.ts-p')||{}).textContent||'');
  await p.evaluate(()=>{ window.__newAudio=0; const A=window.Audio;
    window.Audio=function(u){ window.__newAudio++; return new A(u); }; window.Audio.prototype=A.prototype;
    window.__srcs=[]; const o=window.Voice.play.bind(window.Voice);
    window.Voice.play=function(k,op){ const r=o(k,op); setTimeout(()=>{ try{ window.__srcs.push(k+'|'+((window.__voiceAudio&&window.__voiceAudio.currentSrc)||'').split('/').pop().slice(0,28)); }catch(e){} },150); return r; }; });
  await click('بَاء');
  console.log('NAMEQ', JSON.stringify(q).slice(0,60));
  console.log('NEW_AUDIO_ELEMENTS', await p.evaluate(()=>window.__newAudio));
  console.log('PLAYED', JSON.stringify(await p.evaluate(()=>window.__srcs)));
  await p.screenshot({path:'/tmp/final-nameq-390.png'});
  await p.close();
}
await br.close(); if(srv) srv.kill();
