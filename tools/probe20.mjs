import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9445'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const clickOpt=async(t)=>await p.evaluate(tt=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>(x.textContent||'').includes(tt));if(b){b.click();return true;}return false;},t);
await p.goto('http://127.0.0.1:9445/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1500);
await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
await clickOpt('أَسَد'); await sleep(2100);
await clickOpt('في الأول'); await sleep(2100);
const info=await p.evaluate(()=>{const g=document.querySelector('.ts-glyph');const t=document.querySelector('.ts-top');
  return {top:t?t.textContent.trim():null, glyph:g?g.textContent.trim():null, glyphFont:g?getComputedStyle(g).fontFamily:null,
    body:document.body.innerText.replace(/\s+/g,' ').slice(0,120)};});
console.log('Q3', JSON.stringify(info));
await p.screenshot({path:'/tmp/q3-name.png'});
await br.close(); srv.kill();
