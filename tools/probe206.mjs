import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10323';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
for (const [W,H] of [[390,844],[1024,768]]) {
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  await bootGuest(p,BASE); await sleep(1300);
  await p.evaluate(()=>{location.hash='#/dars/kg1-adab2/11';}); await sleep(2600);
  const r=await p.evaluate(()=>{
    const g=(s)=>{const e=document.querySelector(s); if(!e) return null; const c=getComputedStyle(e); const b=e.getBoundingClientRect();
      return {h:Math.round(b.height), top:Math.round(b.top), bot:Math.round(b.bottom), minH:c.minHeight, disp:c.display, pos:c.position, jc:c.justifyContent, flex:c.flex};};
    return {body:document.body.className.slice(0,80), screen:document.querySelector('.screen')?.className.slice(0,60),
      page:g('.letter-page'), steps:g('.letter-page > .steps'), body2:g('.steps-body'), card:g('.step-listen'), next:g('.steps-next')};
  });
  console.log(`${W}x${H}`, JSON.stringify(r));
  await p.close();
}
await br.close(); srv.kill();
