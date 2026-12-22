import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9487'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await p.goto('http://127.0.0.1:9487/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
const out=await p.evaluate(()=>({
  wordImg: (typeof wordImg==='function') ? wordImg('أ') : 'no-fn',
  lw: (window.LETTER_WORDS||{})['أ'] || (window.LETTER_WORDS||{})['ا'] || null,
  ll: (window.App&&App.state&&App.state.lastLesson)||null
}));
console.log('EVAL', JSON.stringify(out));
await br.close(); srv.kill();
