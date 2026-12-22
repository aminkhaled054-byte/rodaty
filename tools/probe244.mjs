import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10453';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(700);
await p.evaluate(()=>{location.hash='#/bridge/pre-let-0';}); await sleep(2500);
const d=await p.evaluate(()=>{
  const card=document.querySelector('.br-card'), gc=document.querySelector('.br-game-card');
  const st=e=>{ if(!e) return null; const cs=getComputedStyle(e); return {display:cs.display, inline:e.style.display||'(none set)', h:Math.round(e.getBoundingClientRect().height), vis:!!e.offsetParent}; };
  return {card:st(card), gameCard:st(gc), note:(document.querySelector('.br-auto')||{}).textContent,
    cardText:(card?card.textContent.replace(/\s+/g,' ').slice(0,90):null), hash:location.hash,
    gameKids:gc?gc.querySelectorAll('*').length:0};
});
console.log(JSON.stringify(d));
await p.screenshot({path:'/tmp/bridge-390.png'});
await br.close(); srv.kill(); process.exit(0);
