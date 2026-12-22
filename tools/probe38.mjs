import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9481'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:768,height:1366,deviceScaleFactor:1,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9481',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,160)));
const R=(s)=>`(()=>{const e=document.querySelector('${s}');if(!e)return null;const b=e.getBoundingClientRect();return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height),sw:e.scrollWidth,cw:e.clientWidth,sh:e.scrollHeight,ch:e.clientHeight};})()`;
await p.goto('http://127.0.0.1:9481/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3000);
if(!(await p.evaluate(()=>!!document.querySelector('.steps')))){
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3000);
}
console.log('S1-card', JSON.stringify(await p.evaluate(R('.step-card:not([style*="none"])'))));
console.log('S1-steps', JSON.stringify(await p.evaluate(R('.steps'))));
console.log('S1-body', JSON.stringify(await p.evaluate(R('.steps-body'))));
console.log('S1-lock', JSON.stringify(await p.evaluate(R('.steps-lock'))));
console.log('S1-disp', await p.evaluate(()=>{const s=document.querySelector('.steps');const b=document.querySelector('.steps-body');return {steps:getComputedStyle(s).display, body:getComputedStyle(b).display, vh:window.innerHeight};}));
await p.evaluate(()=>{const w=document.querySelector('.steps');if(w&&w.__show)w.__show(2);}); await sleep(2200);
console.log('S3-card', JSON.stringify(await p.evaluate(R('.step-card:not([style*="none"])'))));
console.log('S3-wrap', JSON.stringify(await p.evaluate(R('.write-wrap'))));
console.log('S3-lock', JSON.stringify(await p.evaluate(R('.steps-lock'))));
console.log('S2-card', JSON.stringify(await p.evaluate(R('.step-card:not([style*="none"])'))));
console.log('S3-locktxt', await p.evaluate(()=>{const l=document.querySelector('.steps-lock');return l?l.textContent.trim():null;}));
await p.screenshot({path:'/tmp/tab-step3.png'});
await p.evaluate(()=>{const w=document.querySelector('.steps');if(w&&w.__show)w.__show(1);}); await sleep(2000);
console.log('S2-card-final', JSON.stringify(await p.evaluate(R('.step-card:not([style*="none"])'))));
await p.screenshot({path:'/tmp/tab-step2.png'});
await br.close(); srv.kill();
