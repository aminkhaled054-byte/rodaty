import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10343';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const idx of ['1','11','21']){
  const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  await bootGuest(p,BASE); await sleep(1300);
  await p.evaluate((i)=>{location.hash='#/dars/kg1-ar-letters/'+i;},idx); await sleep(2800);
  const r=await p.evaluate(()=>({t:(document.querySelector('.dars-head .dh-t')||{}).textContent||null, hash:location.hash}));
  console.log(idx, JSON.stringify(r));
  await p.close();
}
await br.close(); srv.kill();
