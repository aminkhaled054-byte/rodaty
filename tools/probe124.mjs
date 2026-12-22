import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9960';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,`http://127.0.0.1:${PORT}`);
// letters path
await p.evaluate(()=>{location.hash='#/bridge/kg1-ar-let-01';}); await sleep(2600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/العب|اللعبة/.test(x.textContent||''));if(b)b.click();}); await sleep(3200);
await p.evaluate(()=>{const els=[...document.querySelectorAll('button,.opt,.tile')].filter(e=>/^[\u0621-\u064A]$/.test(e.textContent.trim()));const w=els.find(e=>e.textContent.trim()!=='أ');if(w)w.click();});
await sleep(1500);
console.log('LETTERS_STRIP',JSON.stringify(await p.evaluate(()=>{const f=document.querySelector('.play-fb');return f?f.textContent:''})));
// words path
await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(3000);
await p.evaluate(()=>{const opts=[...document.querySelectorAll('.ts-opt')];const w=opts.find(o=>!/أَسَد/.test(o.innerText));if(w)w.click();});
await sleep(1500);
console.log('WORDS_STRIP',JSON.stringify(await p.evaluate(()=>{const f=document.querySelector('.ts-fb');return f?f.textContent:''})));
await br.close(); srv.kill();
