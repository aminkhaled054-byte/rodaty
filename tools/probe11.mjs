import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9427'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9427',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const clickOpt=async(t)=>await p.evaluate(tt=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>(x.textContent||'').includes(tt));if(b){b.click();return true;}return false;},t);
const chip=async(t)=>await p.evaluate(tt=>{const b=[...document.querySelectorAll('.ts-chip-l')].find(x=>(x.textContent||'').trim()===tt&&!x.disabled);if(b){b.click();return true;}return false;},t);
await p.goto('http://127.0.0.1:9427/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1500);
await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
for(let i=0;i<8;i++){
  const t=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' '));
  if(/سؤال 4 من 4/.test(t)) break;
  if(/فين؟/.test(t)) await clickOpt('في الأول'); else await clickOpt('أَسَد');
  await sleep(2100);
}
for(const c of ['د','س','أ']){ await chip(c); await sleep(700); }
await sleep(600);
const rect=await p.evaluate(()=>{const r=document.querySelector('.ts-slots');const c=r.closest('.card,.ts-card,.test-card,section')||r.parentElement;const b=c.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height};});
console.log('RECT',JSON.stringify(rect));
console.log('TXT', await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,150)));
await p.screenshot({path:'/tmp/rev-full.png'});
await br.close(); srv.kill();
