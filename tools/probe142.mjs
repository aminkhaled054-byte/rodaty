import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9997';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/bridge/kg1-ar-let-01';}); await sleep(2400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/العب|اللعبة/.test(x.textContent||''));if(b)b.click();}); await sleep(2800);
await p.evaluate(()=>{const els=[...document.querySelectorAll('button,.opt,.tile')].filter(e=>/^[\u0621-\u064A]$/.test(e.textContent.trim()));const w=els.find(e=>e.textContent.trim()!=='أ');if(w)w.click();});
await sleep(1200);
console.log(JSON.stringify(await p.evaluate(()=>{
  const all=[...document.querySelectorAll('.wrong')];
  return all.map(e=>({tag:e.tagName,cls:e.className,style:e.getAttribute('style')||'',bw:getComputedStyle(e).borderWidth,bd:getComputedStyle(e).borderColor,parent:e.parentElement.className}));
})));
await br.close(); srv.kill();
