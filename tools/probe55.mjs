import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9515'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
const reqs=[]; p.on('request',r=>{const u=r.url(); if(/\.mp3/.test(u)) reqs.push(decodeURIComponent(u.split('/').pop().split('?')[0]));});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await p.goto('http://127.0.0.1:9515/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(3000);
reqs.length=0;
await p.evaluate(()=>{const b=document.querySelector('.ts-hear');if(b)b.click();}); await sleep(2500);
console.log('HEAR-Q1', JSON.stringify(reqs));
// درس ٢٩: كارت الكلمة
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/29';}); await sleep(3200);
console.log('L29', JSON.stringify(await p.evaluate(()=>({w:(document.querySelector('.tr-word')||{}).textContent||'', cur:(document.querySelector('.step-h')||{}).textContent||''}))));
await br.close(); srv.kill();
