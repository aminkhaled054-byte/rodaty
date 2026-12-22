import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10014';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await bootGuest(p,BASE); await sleep(1500);
await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(4000);
const prompt=()=>p.evaluate(()=>(document.querySelector('.ts-p')||{}).textContent||'');
const click=async(re)=>{ await p.evaluate((src)=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>new RegExp(src).test(x.textContent)); if(b) b.click();},re); await sleep(2300); };
const shot=async(name)=>{ await p.screenshot({path:`/tmp/${name}.png`}); };
const tiles=()=>p.evaluate(()=>[...document.querySelectorAll('.ts-opt')].map(b=>({
  txt:b.textContent.trim().replace(/\s+/g,' ').slice(0,18),
  img:!!b.querySelector('.ts-opt-im'),
  svg:!!(b.querySelector('.ts-opt-im svg')||b.querySelector('.ts-opt-im img'))
})));
// اعرض سؤال ٦ وسؤال ٧ بس (تعديل في المتصفح للقياس، مش في الملفات)
await p.evaluate(()=>{
  const L=window.TEST_BANKS.kg1_ar.lessons.find(x=>x.lesson_id==='kg1-ar-let-01');
  L.questions=[L.questions[1],L.questions[2],L.questions[4],L.questions[5],L.questions[6]];
});
await p.evaluate(()=>{location.hash='#/lessons';}); await sleep(600);
await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(4000);
for(const i of [0,1,2,3,4]){
  console.log('Q'+[2,3,5,6,7][i], JSON.stringify(await prompt()));
  console.log('TILES', JSON.stringify(await tiles()));
  await shot('q'+[2,3,5,6,7][i]+'-img-390');
  await click(['في الأول','أَلِف','في الوسط','قَرَأَ','فَأْر'][i]);
}
await br.close(); srv.kill();
