import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9460, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new'});
const page=await br.newPage(); await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
page.on('pageerror',e=>console.log('PAGEERR',e.message.slice(0,80)));
await page.goto(B+'/manager.html?t='+Date.now(),{waitUntil:'networkidle2'}); await sleep(2500);
console.log('title', await page.title());
const txt=await page.evaluate(()=>document.body.innerText.slice(0,300).replace(/\n+/g,' | '));
console.log('نص:', txt);
await page.screenshot({path:'/downloads/rooms-1.png'});
// دخول كمديرة
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(e=>/مديرة/.test(e.textContent||'')&&e.offsetParent!==null); if(b)b.click();});
await sleep(500);
const inputs=await page.evaluate(()=>[...document.querySelectorAll('input')].map((i,n)=>({n,ph:i.placeholder,type:i.type,id:i.id})));
console.log('حقول:', JSON.stringify(inputs));
await page.evaluate(()=>{const ins=[...document.querySelectorAll('input')];
  if(ins[0]){ins[0].value='HAMZA-2026'; ins[0].dispatchEvent(new Event('input',{bubbles:true}));}
  if(ins[2]){ins[2].value='1234'; ins[2].dispatchEvent(new Event('input',{bubbles:true}));}});
await sleep(300);
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(e=>/دخول/.test(e.textContent||'')&&e.offsetParent!==null); if(b)b.click();});
await sleep(2500);
console.log('بعد الدخول:', await page.evaluate(()=>document.body.innerText.slice(0,400).replace(/\n+/g,' | ')));
await page.screenshot({path:'/downloads/rooms-2.png'});
// دور على تاب/زرار القاعات
const clicked=await page.evaluate(()=>{
  const els=[...document.querySelectorAll('button,a,[role=tab]')].filter(e=>e.offsetParent!==null);
  const b=els.find(e=>/قاعات|القاعات/.test(e.textContent||''));
  if(b){b.click(); return b.textContent.trim().slice(0,30);} return null;});
console.log('كليك:', clicked); await sleep(1500);
// افتح قاعة
await page.evaluate(()=>{const b=[...document.querySelectorAll('button,div,a')].filter(e=>e.offsetParent!==null&&/^تمهيدي أ/.test((e.textContent||'').trim())); if(b.length)b[0].click();});
await sleep(1500);
await page.screenshot({path:'/downloads/rooms-3.png'});
// زرار تعديل الاسم
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(e=>/تعديل الاسم/.test(e.textContent||'')&&e.offsetParent!==null); if(b)b.click();});
await sleep(800);
const modal=await page.evaluate(()=>{const ov=document.querySelector('.m-ov'); return ov?{open:true,text:ov.innerText.replace(/\n+/g,' | '),input:!!ov.querySelector('input'),nativePrompt:false}:{open:false};});
console.log('المودال:', JSON.stringify(modal));
await page.screenshot({path:'/downloads/rooms-4.png'});
console.log('نص بعد:', await page.evaluate(()=>document.body.innerText.slice(0,300).replace(/\n+/g,' | ')));
await br.close(); srv.kill();
