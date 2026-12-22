import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10013';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
for (const [W,H] of [[390,844],[768,1024],[1440,900]]) {
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  await bootGuest(p,BASE);
  await p.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await sleep(3500);
  await p.evaluate(()=>{try{window.__lessonSteps.__show(2)}catch(e){}}); await sleep(2000);
  const r=await p.evaluate(()=>{const path=window.__gtPath(); const i=Math.round(path.length*0.45);
    return {n:path.length, i, start:path[i].map(Math.round), top:path[0].map(Math.round), vh:innerHeight, scrollY:Math.round(scrollY)};});
  console.log(`VIS ${W} vh=${r.vh} top=${r.top} mid${r.i}=${r.start} midVisible=${r.start[1]>=0&&r.start[1]<=r.vh}`);
  await p.close();
}
await br.close(); srv.kill();
