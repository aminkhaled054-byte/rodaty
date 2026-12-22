import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9911';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{location.hash='#/write/'+encodeURIComponent('أ');}); await sleep(2800);
const d=await p.evaluate(()=>{
  const cv=document.querySelector('canvas');const r=cv?cv.getBoundingClientRect():null;
  const st=(window.__STROKES&&__STROKES['أ'])||null;
  return {cv:r?{w:Math.round(r.width),h:Math.round(r.height)}:null,firstStroke:st?st[0]:null,strokes:st};
});
console.log('WRITE',JSON.stringify(d));
await p.screenshot({path:'/tmp/write-a.png'});
await br.close(); srv.kill();
