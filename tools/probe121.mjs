import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9957';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
await p.setRequestInterception(true);
p.on('request',r=>{ if(/\.js(\?|$)/.test(r.url())) r.abort(); else r.continue(); });
await p.goto(`http://127.0.0.1:${PORT}/index.html?t=`+Date.now(),{waitUntil:'domcontentloaded'});
await sleep(600);
const s=await p.evaluate(()=>({skel:!!document.getElementById('boot-skel'),rows:document.querySelectorAll('#boot-skel .bsk-row').length,
  h:Math.round((document.getElementById('boot-skel')||{getBoundingClientRect:()=>({height:0})}).getBoundingClientRect().height)}));
console.log('JS_BLOCKED',JSON.stringify(s));
await p.screenshot({path:'/tmp/skeleton-nojs-390.png'});
await br.close(); srv.kill();
