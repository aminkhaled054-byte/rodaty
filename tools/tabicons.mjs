import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9175, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2,hasTouch:true});
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(2200);
try{await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});}catch(e){}
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){}});
await sleep(800);
const out=await page.evaluate(()=>[...document.querySelectorAll('#tabs a')].map(a=>{
  const e=a.querySelector('.t-emoji'); const svg=e?e.querySelector('svg'):null;
  const r=e?e.getBoundingClientRect():null;
  return {tab:(a.querySelector('.t-label')||a).textContent.trim(), w:r?+r.width.toFixed(1):null, h:r?+r.height.toFixed(1):null, kind: svg?'svg':(e?('emoji:'+e.textContent.trim()):'none')};
}));
console.log(JSON.stringify(out));
const box=await page.evaluate(()=>{const t=document.querySelector('#tabs').getBoundingClientRect();return {x:Math.round(t.x),y:Math.round(t.y),w:Math.round(t.width),h:Math.round(t.height)}});
await page.screenshot({path:'/tmp/tabbar.png', clip:{x:box.x,y:box.y,width:box.w,height:box.h}});
await br.close(); srv.kill();
