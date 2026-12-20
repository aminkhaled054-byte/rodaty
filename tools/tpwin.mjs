import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9133, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2,hasTouch:true,isMobile:true});
page.on('console',m=>{const t=m.text(); if(/pad_done/.test(t)) console.log('LOG',t);});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
await page.evaluate(()=>{try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
for(let t=0;t<40;t++){ const ok=await page.evaluate(()=>!!document.querySelector('.steps')); if(ok) break; await sleep(250); }
await sleep(1500);
await page.evaluate(()=>{const w=document.querySelector('.steps'); for(let i=0;i<4;i++){try{w.__complete(i)}catch(e){}} try{w.__show(4)}catch(e){} });
await sleep(1200);
const before=await page.evaluate(()=>({step:(document.body.innerText.match(/خطوة\s*\S+\s*\/\s*\S+/)||[''])[0], canvas:!!document.querySelector('.tp-canvas')}));
console.log('BEFORE', JSON.stringify(before));
const res=await page.evaluate(()=>{
  const cv=document.querySelector('.tp-canvas'); const r=cv.getBoundingClientRect();
  const mk=(type,x,y)=>{const t=new Touch({identifier:1,target:cv,clientX:x,clientY:y,pageX:x,pageY:y});
    cv.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[t],targetTouches:type==='touchend'?[]:[t],changedTouches:[t]}));};
  mk('touchstart', r.x+r.width*0.30, r.y+r.height*0.25);
  for(let row=0; row<24; row++){ const y=r.y+r.height*(0.15+0.7*row/23);
    for(let i=0;i<30;i++){ mk('touchmove', r.x+r.width*(0.20+0.60*i/29), y); } }
  mk('touchend', r.x+r.width*0.8, r.y+r.height*0.85);
  return {diag:window.__tp||null};
});
console.log('DRAW', JSON.stringify(res));
await sleep(2600);
const after=await page.evaluate(()=>{const n=document.querySelector('.steps-next');
  return {step:(document.body.innerText.match(/خطوة\s*\S+\s*\/\s*\S+/)||[''])[0], nextDisabled:n?!!n.disabled:null, head:(document.querySelector('.tp-head')||{}).textContent};});
console.log('AFTER', JSON.stringify(after));
await page.screenshot({path:'/tmp/tpwin.png'});
await br.close(); srv.kill();
