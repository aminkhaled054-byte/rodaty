import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10691';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1000);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const p=await br.newPage();
await p.setViewport({width:768,height:1024,isMobile:false,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/1';}); await sleep(5000);
const g=await p.evaluate(()=>{
  const q=s=>document.querySelector(s);
  const D=e=>{if(!e)return null;const c=getComputedStyle(e);const r=e.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),disp:c.display,flex:c.flex,wd:c.width,mw:c.maxWidth,obj:c.objectFit};};
  const img=q('.sa-pic img');
  return {card:D(q('.letter-page .step-card')), say:D(q('.say-along')), pic:D(q('.sa-pic')), img:D(img),
    nat:img?[img.naturalWidth,img.naturalHeight]:null, src:img?img.currentSrc.slice(-40):null,
    steps:D(q('.letter-page>.steps')), body:D(q('.steps-body'))};
});
console.log(JSON.stringify(g,null,1));
srv.kill(); await br.close(); process.exit(0);
