import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10345';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
for (const idx of ['1','2','3','4','5','6']){
  const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  await bootGuest(p,BASE); await sleep(1100);
  await p.evaluate((i)=>{location.hash='#/dars/kg1-ar-letters/'+i;},idx); await sleep(2400);
  const r=await p.evaluate(()=>{const c=document.querySelector('.step-card'); return {cls:(document.querySelector('.screen')||{}).className?.slice(0,30), txt:(c?c.innerText:'').replace(/\s+/g,' ').slice(0,60)};});
  console.log(idx, JSON.stringify(r));
  await p.close();
}
await br.close(); srv.kill();
