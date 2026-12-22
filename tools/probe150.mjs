import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10010';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await sleep(1500);
await p.evaluate(()=>{ location.hash='#/test/kg1-ar-let-01'; }); await sleep(4000);
console.log('DOM', JSON.stringify(await p.evaluate(()=>({
  qcls:[...document.querySelectorAll('.ts-q,.ts-p')].map(x=>x.className+':'+x.textContent.trim().slice(0,30)),
  btns:[...document.querySelectorAll('.ts-opt')].map(b=>b.textContent.trim().slice(0,14)),
  nav:[...document.querySelectorAll('button')].map(b=>b.textContent.trim().slice(0,14)).filter(t=>t)
}))));
await br.close(); srv.kill();
