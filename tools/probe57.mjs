import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9519'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
const reqs=[]; p.on('request',r=>{const u=r.url(); if(/\.mp3/.test(u)) reqs.push(decodeURIComponent(u.split('/').pop().split('?')[0]));});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await p.goto('http://127.0.0.1:9519/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(3000);
reqs.length=0;
await p.evaluate(()=>{const b=document.querySelector('.ts-hear');if(b)b.click();}); await sleep(2500);
console.log('HEAR-Q1', JSON.stringify(reqs));
// درس ٢٩: كارت الكلمة
const idx=await p.evaluate(()=>{const f=window.__findBook('kg1-ar-letters'); const L=f.book.lessons; return L.findIndex(x=>x.id==='kg1-ar-let-29');});
console.log('IDX', idx);
await p.evaluate(i=>{
  try { const f=window.__findBook('kg1-ar-letters'); f.book.lessons.forEach(function(l){ window.App.state.learned['dars_'+l.id]=true; }); window.App.save&&App.save(); } catch(e){}
  location.hash='#/dars/kg1-ar-letters/'+i;
}, idx); await sleep(3400);
const info=await p.evaluate(()=>({title:(document.querySelector('.steps-lesson')||{}).textContent||'', w:(document.querySelector('.tr-word')||{}).textContent||'', say:(document.querySelector('.mic-hint')||{}).textContent||'', heads:[...document.querySelectorAll('.step-h')].map(x=>x.textContent.trim())}));
console.log('L29', JSON.stringify(info));
await br.close(); srv.kill();
