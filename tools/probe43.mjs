import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9491'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await p.goto('http://127.0.0.1:9491/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters';}); await sleep(2600);
const out=await p.evaluate(()=>{
  const f=window.__findBook?window.__findBook('kg1-ar-letters'):null;
  const L=(f&&f.book&&f.book.lessons)||[];
  return {n:L.length, first6:L.slice(0,6).map(x=>x.id+'|'+(x.section||'-')),
    last6:L.slice(-6).map(x=>x.id+'|'+(x.section||'-'))};
});
console.log('LESSONS', JSON.stringify(out));
await br.close(); srv.kill();
