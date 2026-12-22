import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9407'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:360,height:640,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('http://127.0.0.1:9407/index.html#/dars/kg1-ar-letters/0',{waitUntil:'domcontentloaded'}); await sleep(3000);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();});
await sleep(1200);
await p.goto('http://127.0.0.1:9407/index.html#/dars/kg1-ar-letters/0',{waitUntil:'domcontentloaded'}); await sleep(3000);
const r=await p.evaluate(()=>{
  const q=s=>[...document.querySelectorAll(s)].map(e=>({cls:e.className,t:(e.textContent||'').trim().slice(0,10),vis:e.offsetParent!==null}));
  const c=document.querySelector('.sa-letter-card'); const chain=[];
  let e=c; while(e && e!==document.body){ chain.push((e.className||e.tagName)+' :: '+getComputedStyle(e).display); e=e.parentElement; }
  return {chain};
});
console.log(JSON.stringify(r));
await p.screenshot({path:'/downloads/tour/v708-alf-listen2.png'});
await br.close(); srv.kill();
