import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9992';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(4000);
await p.evaluate(()=>{try{window.__lessonSteps.__show(2)}catch(e){}}); await sleep(2000);
const m=await p.evaluate(()=>{
  const c=[...document.querySelectorAll('canvas')].filter(x=>{const r=x.getBoundingClientRect();return r.width>50})[0];
  const r=c?c.getBoundingClientRect():null;
  const st=(window.__STROKES&&window.__STROKES['أ'])||null;
  const first=st?st[0]:null;
  return {canvas:c?[c.width,c.height]:null,rect:r?[Math.round(r.width),Math.round(r.height),Math.round(r.top)]:null,
    strokes:st?st.length:0, firstStroke:first?{n:first.length,x0:Math.round(first[0][0]),y0:Math.round(first[0][1]),x1:Math.round(first[first.length-1][0])}:null,
    secondStroke:st&&st[1]?{x0:Math.round(st[1][0][0]),y0:Math.round(st[1][0][1])}:null};
});
console.log('TRACE_A',JSON.stringify(m));
await p.screenshot({path:'/tmp/trace-alef-after.png'});
await br.close(); srv.kill();
