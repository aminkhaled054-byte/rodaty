import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10053';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:1200,height:900});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
p.on('console',m=>{ const t=m.text(); if(/error|Error/.test(t)) console.log('CONSOLE',t.slice(0,140)); });
await p.goto(`${BASE}/audit.html?book=kg1-ar-letters&limit=3`,{waitUntil:'domcontentloaded'});
for (let i=0;i<40;i++){ await sleep(1000); const st=await p.evaluate(()=>document.getElementById('state').textContent); if(st==='جاهز') break; }
const out=await p.evaluate(()=>document.getElementById('out').textContent);
console.log(out.slice(0,1500));
console.log('SUM:', await p.evaluate(()=>document.getElementById('sum').textContent));
await br.close(); srv.kill();
