import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9571'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9571/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1500);
await p.evaluate(()=>{
  window.__played=[];
  if(window.Voice&&Voice.play){const o=Voice.play;Voice.play=function(k,op){try{window.__played.push(String(k))}catch(e){};return o.apply(this,arguments)};}
  try{App.state.learned['dars_kg1-ar-let-28']=true;}catch(e){}
  location.hash='#/dars/kg1-ar-letters/28';
}); await sleep(4500);
const d=await p.evaluate(()=>({
  played:window.__played||[],
  title:(document.querySelector('.step-h')||{}).textContent||'',
  words:[...document.querySelectorAll('.sa-ch, .blk-words .wchip, .word-chips .wchip, .step-h')].map(e=>e.textContent.trim()).slice(0,8),
  body:document.body.innerText.replace(/\n+/g,' | ').slice(0,220)
}));
console.log('D',JSON.stringify(d));
await p.screenshot({path:'/tmp/l29.png'});
await br.close(); srv.kill();
