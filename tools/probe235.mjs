import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10445';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(800);
for(const h of ['#/dars/kg1-adab2/8','#/dars/kg1-adab2/0','#/dars/kg1-manners/0']){
  await p.evaluate(x=>{location.hash=x;},h); await sleep(2600);
  const i=await p.evaluate(()=>({hash:location.hash, ls:window.__lessonId||null, idx:window.__lastIdx, book:window.__lastBook, body:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,140), dars:document.body.classList.contains('dars-mode'), cards:document.querySelectorAll('.step-card').length, pic:(()=>{const im=document.querySelector('.dars-head img');if(!im)return null;const b=im.getBoundingClientRect();return {w:Math.round(b.width),h:Math.round(b.height),vis:!!im.offsetParent};})()}));
  console.log(h,'=>',JSON.stringify(i));
}
await p.screenshot({path:'/tmp/probe235.png'});
await br.close(); srv.kill(); process.exit(0);
