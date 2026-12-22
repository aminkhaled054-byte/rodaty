import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9651'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:768,height:1366,deviceScaleFactor:1,isMobile:false,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9651/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1500);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters';}); await sleep(2500);
const m=await p.evaluate(()=>{
  const sec=document.querySelector('.dars-sec-h, .sec-h, .section-h');
  const cards=[...document.querySelectorAll('.lesson-card, .dars-card, .lcard')].slice(0,4).map(c=>{const r=c.getBoundingClientRect();return {cls:c.className.slice(0,30),x:Math.round(r.x),w:Math.round(r.width),y:Math.round(r.y)}});
  const s=sec?sec.getBoundingClientRect():null;
  return {sec:s?{x:Math.round(s.x),w:Math.round(s.width),y:Math.round(s.y),txt:sec.textContent.slice(0,30),cls:sec.className}:null, cards, vw:window.innerWidth};
});
console.log('M',JSON.stringify(m));
await p.screenshot({path:'/tmp/list768.png'});
await br.close(); srv.kill();
