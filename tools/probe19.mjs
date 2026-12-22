import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9443'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const counter=async()=>await p.evaluate(()=>{const l=document.querySelector('.gd-lbl');return l?l.textContent.trim():null;});
const target=async()=>await p.evaluate(()=>{const h=document.querySelector('[data-target]');return h?h.getAttribute('data-target'):null;});
await p.goto('http://127.0.0.1:9443/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1600);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2600);
if(!(await p.evaluate(()=>!!document.querySelector('.steps')))){
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1600);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2600);
}
// نشغّل لعبة «فين حرف» من نفس المسار اللي التطبيق بيستخدمه
await p.evaluate(()=>{ window.__lessonGame = { kind:'find', data:{ answer:'أ', choices:['ب','ت','ج'] }, back:null };
  const host=document.createElement('div'); host.id='ghosthost'; document.body.appendChild(host);
  window.startGame('find', host, function(){}); });
await sleep(2600);
console.log('C0', await counter(), 'target', await target());
// دوس غلط (حرف مش الهدف)
await p.evaluate(t=>{const b=[...document.querySelectorAll('.opt')].find(x=>(x.textContent||'').trim()!==t&&!x.disabled);if(b)b.click();}, await target());
await sleep(900);
console.log('AFTER-WRONG-1', await counter(), 'target', await target());
await sleep(2200);
console.log('AFTER-WRONG-1b', await counter(), 'target', await target());
// دوس صح
await p.evaluate(t=>{const b=[...document.querySelectorAll('.opt')].find(x=>(x.textContent||'').trim()===t&&!x.disabled);if(b)b.click();}, await target());
await sleep(2800);
console.log('AFTER-CORRECT', await counter(), 'target', await target());
await br.close(); srv.kill();
