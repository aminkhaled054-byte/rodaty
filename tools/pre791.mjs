import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10966';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(900);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const p=await br.newPage();
await p.setViewport({width:360,height:791,deviceScaleFactor:3,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await sleep(6000);
const g=await p.evaluate(()=>{
  const R=e=>{if(!e)return null;const q=e.getBoundingClientRect();return {t:Math.round(q.top),b:Math.round(q.bottom),w:Math.round(q.width),h:Math.round(q.height)};};
  const card=document.querySelector('.letter-page .step-card');
  const gi=document.querySelector('img.sa-bigletter-img, img.sa-letter-img');
  const says=[...document.querySelectorAll('.say-again')].filter(x=>x.offsetParent);
  return {vh:innerHeight, bigLetter:window.__bigLetter||null,
    nBig:document.querySelectorAll('img.sa-bigletter-img, img.sa-letter-img').length,
    nBigText:document.querySelectorAll('.sa-bigletter, .sa-letter-over').length,
    nat:gi?[gi.naturalWidth,gi.naturalHeight]:null, src:gi?gi.currentSrc.split('/').pop():null,
    big:R(gi), card:R(card), inCard: gi&&card ? (gi.getBoundingClientRect().top>=card.getBoundingClientRect().top-1 && gi.getBoundingClientRect().bottom<=card.getBoundingClientRect().bottom+1):null,
    nSays:says.length, say:says.map(R), sayBelowCard: says[0]&&card ? (says[0].getBoundingClientRect().top > card.getBoundingClientRect().bottom) : null,
    next:R(document.querySelector('.steps-next'))};
});
console.log('PRE791 '+JSON.stringify(g));
await p.screenshot({path:'/tmp/pre791.png'});
srv.kill(); await br.close(); process.exit(0);
