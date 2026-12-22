import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10051';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:1024,height:768});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,110)));
await bootGuest(p,BASE); await sleep(1400);
const routes=[...Array(6)].map((_,i)=>'#/dars/kg1-ar-letters/'+i).concat([...Array(4)].map((_,i)=>'#/dars/pre-letters/'+i));
for (const r of routes){
  await p.evaluate(x=>{location.hash=x;},r); await sleep(2600);
  const idx=await p.evaluate(()=>[...document.querySelectorAll('.step-card')].findIndex(c=>/شوف الحرف في الكلمات/.test(c.textContent||'')));
  if(idx<0){ console.log(r,'NO-CARD'); continue; }
  await p.evaluate(i=>{ try{__lessonSteps.__show(i);}catch(e){} },idx); await sleep(1100);
  const t=await p.evaluate(()=>[...document.querySelectorAll('.pos-tile')].map(b=>({
    w:b.getAttribute('data-word'), pic:(b.querySelector('.pos-pic')||{}).textContent||'', hasSvg:!!b.querySelector('.pos-pic svg'),
    clip:b.__clip||null, hl:(b.querySelector('.pos-hl')||{}).textContent||null })));
  console.log(r, JSON.stringify(t));
}
await br.close(); srv.kill();
