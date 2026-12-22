import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10017';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await bootGuest(p,BASE); await sleep(1800);
// q7 بس (فَأْر) و q4 (رتّب)
await p.evaluate(()=>{ const L=window.TEST_BANKS.kg1_ar.lessons.find(x=>x.lesson_id==='kg1-ar-let-01'); L.questions=[L.questions[3],L.questions[6]]; });
await p.evaluate(()=>{location.hash='#/lessons';}); await sleep(500);
await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(4000);
console.log('Q_SORT', await p.evaluate(()=>(document.querySelector('.ts-p')||{}).textContent||''));
await p.evaluate(()=>{ window.__log=[]; const o=window.Voice.play.bind(window.Voice); window.Voice.play=function(k,op){ window.__log.push(k); return o(k,op); };
  if(window.Voice.seq){ const s=window.Voice.seq.bind(window.Voice); window.Voice.seq=function(l,op){ window.__log.push('SEQ:'+l.join('>')); return s(l,op); }; } });
// اسمع السؤال (كليب الترتيب)
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/اسمع السؤال/.test(x.textContent)); if(b) b.click();});
await sleep(4500);
console.log('SORT_LOG', JSON.stringify(await p.evaluate(()=>window.__log)));
// دلوقتي q7
await p.evaluate(()=>{ location.hash='#/test/kg1-ar-let-01'; });
await p.evaluate(()=>{ const L=window.TEST_BANKS.kg1_ar.lessons.find(x=>x.lesson_id==='kg1-ar-let-01'); L.questions=[L.questions[6]]; });
await p.evaluate(()=>{location.hash='#/lessons';}); await sleep(500);
await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(4000);
await p.evaluate(()=>{ window.__log=[]; });
console.log('Q_FA2R', await p.evaluate(()=>(document.querySelector('.ts-p')||{}).textContent||''));
await p.evaluate(()=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>/فَأْر/.test(x.textContent)); if(b) b.click();});
await sleep(3500);
console.log('FA2R_LOG', JSON.stringify(await p.evaluate(()=>window.__log)));
await br.close(); srv.kill();
