import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9131, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2,hasTouch:true,isMobile:true});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
await page.evaluate(()=>{try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
await sleep(3000);
await page.evaluate(()=>{const w=document.querySelector('.steps'); for(let i=0;i<4;i++){try{w.__complete(i)}catch(e){}} try{w.__show(4)}catch(e){} });
await sleep(900);
const base=await page.evaluate(()=>{const cv=document.querySelector('.tp-canvas'); return {w:cv.width,h:cv.height,diag:window.__tp||null};});
console.log('BASE', JSON.stringify(base));
// ارسم على الشكل نفسه: خطوط أفقية عبر نص اللوحة
const res=await page.evaluate(()=>{
  const cv=document.querySelector('.tp-canvas'); const r=cv.getBoundingClientRect();
  const mk=(type,x,y)=>{const t=new Touch({identifier:1,target:cv,clientX:x,clientY:y,pageX:x,pageY:y});
    cv.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[t],targetTouches:type==='touchend'?[]:[t],changedTouches:[t]}));};
  mk('touchstart', r.x+r.width*0.30, r.y+r.height*0.25);
  for(let row=0; row<24; row++){
    const y=r.y+r.height*(0.15+0.7*row/23);
    for(let i=0;i<30;i++){ mk('touchmove', r.x+r.width*(0.20+0.60*i/29), y); }
  }
  mk('touchend', r.x+r.width*0.8, r.y+r.height*0.85);
  const x=cv.getContext('2d'); const d=x.getImageData(0,0,cv.width,cv.height).data; let n=0; for(let i=3;i<d.length;i+=4) if(d[i]>10) n++;
  const nx=document.querySelector('.steps-next');
  return {ink:n, diag:window.__tp||null, nextDisabled:nx?!!nx.disabled:null, cov:cv.getAttribute('data-cov')};
});
console.log('AFTER', JSON.stringify(res));
await page.screenshot({path:'/tmp/tpcov.png'});
await br.close(); srv.kill();
