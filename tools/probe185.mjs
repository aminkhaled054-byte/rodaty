import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10057';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:1024,height:768});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,110)));
await bootGuest(p,BASE); await sleep(1400);
await p.evaluate(()=>{location.hash='#/bridge/kg1-ar-let-01';}); await sleep(3000);
const r=await p.evaluate(()=>({txt:(document.body.innerText||'').replace(/\n+/g,' | ').slice(0,400),
  btns:[...document.querySelectorAll('button,a')].map(b=>b.textContent.trim().slice(0,24)).filter(Boolean).slice(0,10)}));
console.log(JSON.stringify(r));
await br.close(); srv.kill();
