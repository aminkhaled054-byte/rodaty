import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10037';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:1024,height:768});
const read=async()=>p.evaluate(()=>({
  stateName:(App.state||{}).name, kidName:(window.KidName?KidName():null),
  chip:(document.querySelector('.b2-namerow h1')||{}).textContent||null,
  cert:(document.querySelector('.cert .name')||{}).textContent||null
}));
await bootGuest(p,BASE); await sleep(1600);
console.log('ضيف جديد:', JSON.stringify(await read()));
await p.screenshot({path:'/tmp/guest-chip-1024.png'});
await p.evaluate(()=>{location.hash='#/cert';}); await sleep(1500);
console.log('الشهادة (جديد):', JSON.stringify(await read()));
await p.screenshot({path:'/tmp/guest-cert-1024.png'});
// نحاكي بروفايل قديم مخزّن باسم «ضيف»
await p.evaluate(()=>{
  const st=JSON.parse(localStorage.getItem('rodaty_v2')||'{}');
  if(st.profiles&&st.profiles[0]){ st.profiles[0].name='ضيف'; }
  localStorage.setItem('rodaty_v2',JSON.stringify(st));
});
await p.reload({waitUntil:'domcontentloaded'}); await sleep(3000);
await p.evaluate(()=>{location.hash='#/home';}); await sleep(1500);
console.log('بروفايل قديم «ضيف» — الرئيسية:', JSON.stringify(await read()));
await p.evaluate(()=>{location.hash='#/cert';}); await sleep(1500);
console.log('بروفايل قديم «ضيف» — الشهادة:', JSON.stringify(await read()));
// بروفايل مسمّى: لازم اسمه يفضل زي ما هو
await p.evaluate(()=>{
  const st=JSON.parse(localStorage.getItem('rodaty_v2')||'{}');
  if(st.profiles&&st.profiles[0]){ st.profiles[0].name='يوسف'; }
  localStorage.setItem('rodaty_v2',JSON.stringify(st));
});
await p.reload({waitUntil:'domcontentloaded'}); await sleep(3000);
await p.evaluate(()=>{location.hash='#/home';}); await sleep(1500);
console.log('بروفايل مسمّى «يوسف»:', JSON.stringify(await read()));
await p.evaluate(()=>{location.hash='#/cert';}); await sleep(1500);
console.log('شهادة «يوسف»:', JSON.stringify(await read()));
await br.close(); srv.kill();
