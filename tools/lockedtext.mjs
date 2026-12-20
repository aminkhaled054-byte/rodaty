import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9077, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/games')}catch(e){location.hash='#/games'}}); await sleep(2000);
const out=await page.evaluate(()=>{
  const cards=[...document.querySelectorAll('.game-card')];
  return cards.map(a=>{const d=a.querySelector('.g-desc'); const cs=d?getComputedStyle(d):null; const bd=d?d.querySelector('bdi'):null; const bcs=bd?getComputedStyle(bd):null;
   const r=a.getBoundingClientRect();
   return {locked:a.classList.contains('locked'), name:(a.querySelector('.g-name')||{}).textContent, desc:d?d.textContent:'', dir:cs?cs.direction:null, bdi:!!bd, bdiBidi:bcs?bcs.unicodeBidi:null, bdiDir:bcs?bcs.direction:null, rect:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}};}).filter(c=>c.locked);
});
console.log(JSON.stringify(out,null,1));
const first=out.find(o=>o.locked);
if(first) await page.screenshot({path:'/tmp/locked.png', clip:{x:Math.max(0,first.rect.x-4),y:Math.max(0,first.rect.y-4),width:Math.min(360,first.rect.w+8),height:first.rect.h+8}});
await br.close(); srv.kill();
