import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10777';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1000);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const p=await br.newPage();
await p.setViewport({width:360,height:780,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/1';}); await sleep(6000);
await p.evaluate(()=>{const d=document.querySelector('.steps-dots .step-dot[data-step="4"]'); if(d) d.click();}); await sleep(6000);
const g=await p.evaluate(()=>{
  const card=[...document.querySelectorAll('.letter-page .step-card')].filter(c=>c.offsetParent)[0];
  const r=card?card.getBoundingClientRect():null;
  return {card:card?Math.round(r.height):null, cls:card?card.className:null,
    kids:card?[...card.children].map(c=>c.className+':'+Math.round(c.getBoundingClientRect().height)):null,
    sayCount:document.querySelectorAll('.fl-say').length,
    gameVis:[...document.querySelectorAll('.fl-game')].map(e=>[e.className,!!e.offsetParent,Math.round(e.getBoundingClientRect().height)]),
    hitCount:[...document.querySelectorAll('.fl-hit,.fl-card')].filter(e=>e.offsetParent).length};
});
console.log(JSON.stringify(g));
await p.screenshot({path:'/tmp/g4.png'});
srv.kill(); await br.close(); process.exit(0);
