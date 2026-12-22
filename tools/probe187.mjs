import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10150';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:1024,height:768});
await bootGuest(p,`http://127.0.0.1:${PORT}`); await sleep(1400);
for (const r of ['#/dars/kg1-ar-letters/0','#/dars/pre-letters/0']){
  await p.evaluate(x=>{location.hash=x;},r); await sleep(3000);
  const info=await p.evaluate(()=>[...document.querySelectorAll('.step-card')].map((c,i)=>({
    i:i+1,h:(c.querySelector('.step-h')||{}).textContent||'',
    btns:[...c.querySelectorAll('button')].map(b=>({t:b.textContent.trim().slice(0,14),ds:b.getAttribute('data-say'),dk:b.getAttribute('data-key'),cl:b.className.slice(0,26)}))
  })));
  console.log(r, JSON.stringify(info).slice(0,900));
}
await br.close(); srv.kill();
