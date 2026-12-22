import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9961';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{location.hash='#/write/'+encodeURIComponent('أ');}); await sleep(3000);
const m=await p.evaluate(()=>{
  const c=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0];
  const r=c?c.getBoundingClientRect():null;
  const strokes=(window.__STROKES&&window.__STROKES['أ'])||null;
  return {hash:location.hash,canvas:c?[c.width,c.height]:null,rect:r?[Math.round(r.width),Math.round(r.height),Math.round(r.top)]:null,
    docH:document.documentElement.scrollHeight, strokes:strokes?strokes.map(s=>({n:(s.pts||[]).length,dot:!!s.dot,first:(s.pts||[])[0],last:(s.pts||[]).slice(-1)[0]})):null};
});
console.log('WRITE',JSON.stringify(m).slice(0,600));
await p.screenshot({path:'/tmp/write-alef-390.png',fullPage:false});
await br.close(); srv.kill();
