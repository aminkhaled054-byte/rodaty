import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10016';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await bootGuest(p,BASE); await sleep(2000);
const keys=await p.evaluate(async()=>{
  await window.Voice.loadIndex();
  const out={};
  ['أَ','بَ','تَ','رتّب حروف كلمة «أَرْنَب»','أول صوت في كلمة «أَرْنَب» إيه؟'].forEach(t=>{
    out[t]= window.Voice.wordKey? window.Voice.wordKey(t) : null;
  });
  out.hasNew= window.Voice.has('word-efe4842c24');
  out.hasQ1= window.Voice.has('question-49e668ccea');
  out.hasQ8= window.Voice.has('question-e4e981929f');
  return out;
});
console.log('KEYS', JSON.stringify(keys));
await p.evaluate(()=>{ window.__log=[]; const o=window.Voice.play.bind(window.Voice);
  window.Voice.play=function(k,op){ window.__log.push(k); return o(k,op); };
  if(window.Voice.seq){ const s=window.Voice.seq.bind(window.Voice); window.Voice.seq=function(l,op){ window.__log.push('SEQ:'+l.join('>')); return s(l,op); }; } });
// q8: عرض السؤال الأخير بس
await p.evaluate(()=>{ const L=window.TEST_BANKS.kg1_ar.lessons.find(x=>x.lesson_id==='kg1-ar-let-01'); L.questions=[L.questions[7]]; });
await p.evaluate(()=>{location.hash='#/lessons';}); await sleep(500);
await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(4500);
console.log('Q8', await p.evaluate(()=>(document.querySelector('.ts-p')||{}).textContent||''));
await p.evaluate(()=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>/أَ/.test(x.textContent)); if(b) b.click();});
await sleep(2500);
console.log('PLAYED_Q8', JSON.stringify(await p.evaluate(()=>window.__log)));
await p.evaluate(()=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>/بَ/.test(x.textContent)); if(b) b.click();});
await sleep(6000);
console.log('PLAYED_WRONG', JSON.stringify(await p.evaluate(()=>window.__log)));
await br.close(); srv.kill();
