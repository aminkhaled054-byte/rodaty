import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10995';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(900);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const p=await br.newPage();
await p.setViewport({width:360,height:791,deviceScaleFactor:3,isMobile:true,hasTouch:true});
await p.evaluateOnNewDocument(()=>{ try{localStorage.setItem('rodaty.stars.total','22');}catch(e){} });
await bootGuest(p,BASE); await sleep(1500);
// الشهادة
await p.evaluate(()=>{location.hash='#/cert';}); await sleep(2400);
console.log('cert:', JSON.stringify(await p.evaluate(()=>{
  const c=document.querySelector('.cert');
  return {nameLine: !!document.querySelector('.cert .name'), nameTxt:(document.querySelector('.cert .name')||{}).textContent||'',
    starsLine:(document.querySelector('.cert .stars')||{}).textContent||'',
    lines:[...document.querySelectorAll('.cert div,.cert h2')].map(x=>x.textContent.trim()).filter(Boolean)};
})));
await p.screenshot({path:'/tmp/v970-cert.png'});
// اللعبة
await p.evaluate(()=>{location.hash='#/game/arq-before';}); await sleep(2600);
console.log('game:', JSON.stringify(await p.evaluate(()=>({hash:location.hash,
  body:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,160)}))));
await p.screenshot({path:'/tmp/v970-game.png'});
await br.close(); srv.kill();
