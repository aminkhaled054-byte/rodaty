import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10509';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1200);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const p=await br.newPage(); await p.setViewport({width:360,height:655,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1400);
await p.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await sleep(4600);
console.log('TREE '+JSON.stringify(await p.evaluate(()=>{
  const card=document.querySelector('.step-card'); if(!card) return null;
  const walk=(el,d)=>{ if(d>3) return []; const out=[]; for(const c of el.children){ const q=c.getBoundingClientRect(); out.push({d, c:String(c.className||c.tagName).slice(0,30), tag:c.tagName, h:Math.round(q.height), w:Math.round(q.width)}); out.push(...walk(c,d+1)); } return out; };
  return walk(card,0).slice(0,14);
})));
srv.kill(); await br.close(); process.exit(0);
