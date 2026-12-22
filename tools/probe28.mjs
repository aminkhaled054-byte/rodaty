import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9461'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const probe=async()=>await p.evaluate(()=>[...document.querySelectorAll('.ts-tile')].map(b=>{
  const s=getComputedStyle(b); return {t:b.innerText.replace(/\s+/g,'').slice(0,8), bg:s.backgroundColor, bd:s.borderColor, cls:b.className};
}));
await p.goto('http://127.0.0.1:9461/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1600);
for (let k=0;k<2;k++){
  await p.evaluate(()=>{location.hash='#/home';}); await sleep(600);
  await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(2400);
  console.log('LOAD'+k, JSON.stringify(await probe()));
}
await p.screenshot({path:'/tmp/tiles.png'});
await br.close(); srv.kill();
