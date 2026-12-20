import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8998, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1500);
console.log('NAME', JSON.stringify(await page.evaluate(()=>({state:(App.state||{}).name, ls:Object.keys(localStorage).filter(k=>/name|profile|kid/i.test(k)).map(k=>k+'='+String(localStorage.getItem(k)).slice(0,60))}))));
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2600);
const L=await page.evaluate(()=>{
  const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height),bottom:Math.round(b.bottom)};};
  const card=[...document.querySelectorAll('.step-card')].find(c=>c.offsetParent);
  const wrap=card&&card.querySelector('.ge-wrap');
  const grid=card&&card.querySelector('.opts,.ge-pic')?card.querySelector('.opts,.ge-pic').parentElement:null;
  const pics=[...(card?card.querySelectorAll('.ge-pic'):[])].filter(p=>p.offsetParent);
  return {body:r(document.querySelector('.steps-body')), card:r(card), wrap:r(wrap), grid:r(card&&card.querySelector('.opts,.ge-pic')), firstPic:r(pics[0]), pics:pics.length, inner:(card&&card.innerText||'').replace(/\n/g,' | ').slice(0,120)};
});
console.log('LAYOUT', JSON.stringify(L));
await br.close(); srv.kill();
