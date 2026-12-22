import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10341';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const route of ['#/dars/kg1-ar-let-01','#/dars/kg1-ar-let-01/11','#/dars/kg1-ar-letters']) {
  const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,90))); p.on('console',m=>{if(m.type()==='error') errs.push('C:'+m.text().slice(0,80));});
  await bootGuest(p,BASE); await sleep(1400);
  await p.evaluate((r)=>{location.hash=r;},route); await sleep(3000);
  const r=await p.evaluate(()=>({hash:location.hash, screen:(document.querySelector('.screen')||{}).className||null,
    cards:document.querySelectorAll('.step-card').length, visCards:[...document.querySelectorAll('.step-card')].filter(c=>c.offsetParent).length,
    h1:(document.querySelector('.dars-head .dh-t')||{}).textContent||null, body:(document.querySelector('.steps-body')||{}).innerHTML?.length||0}));
  console.log(route, JSON.stringify(r), 'ERR', errs.slice(0,2).join(' | '));
  await p.close();
}
await br.close(); srv.kill();
