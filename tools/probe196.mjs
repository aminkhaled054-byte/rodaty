import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10291';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:1024,height:768});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto(`${BASE}/manager.html`,{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{ const ins=[...document.querySelectorAll('input')];
  const code=ins.find(i=>/كود/.test(i.placeholder||''))||ins[0];
  const pin=ins.find(i=>/الرمز/.test(i.placeholder||''))||ins[2];
  if(code){code.value='HAMZA-2026';code.dispatchEvent(new Event('input',{bubbles:true}));}
  if(pin){pin.value='1234';pin.dispatchEvent(new Event('input',{bubbles:true}));}
  const b=[...document.querySelectorAll('button')].find(x=>/دخول|ابدأ/.test(x.textContent||'')); if(b) b.click(); });
await sleep(2500);
// حالة تجربة فاضل ٣ أيام + سعر من الـAPI (مُحاكى)
await p.evaluate(()=>{
  window.Mgr.db.subscription=function(){ return Promise.resolve({status:'trial', plan:'launch', price:199, child_limit:40, days_left:3, trial_ends_at:'2026-12-25', paid_until:null}); };
  window.Mgr.db.price=function(){ return Promise.resolve({plan:'launch', price:199, child_limit:40, trial_days:14, pay_info:{instapay:null, whatsapp:null, note:null}}); };
  window.Mgr.db.payments=function(){ return Promise.resolve([{id:'p1', amount:199, months:1, ref:'IP-9931', status:'pending', created_at:'2026-12-22'}][0]?[{id:'p1', amount:199, months:1, ref:'IP-9931', status:'pending', created_at:'2026-12-22'}]:[]); };
  window.Mgr.subCache=null; window.Mgr.subLoaded=false; window.Mgr.subPrice=null;
  location.hash='#/rooms';
});
await sleep(1500);
const banner=await p.evaluate(()=>{const b=document.querySelector('.m-sub-warn'); return b?b.innerText.replace(/\n+/g,' | '):null;});
console.log('BANNER', JSON.stringify(banner));
await p.evaluate(()=>{location.hash='#/sub';}); await sleep(1800);
const txt=await p.evaluate(()=>(document.getElementById('m-main')||{}).innerText?.replace(/\n+/g,' | ').slice(0,700));
console.log('SCREEN', JSON.stringify(txt));
await p.screenshot({path:'/tmp/sub-stub-1024.png'});
const geo=await p.evaluate(()=>[...document.querySelectorAll('.m-sub-form .m-input')].map(i=>{const r=i.getBoundingClientRect(); return [Math.round(r.width),Math.round(r.height)];}));
console.log('INPUT-SIZES', JSON.stringify(geo));
await br.close(); srv.kill();
