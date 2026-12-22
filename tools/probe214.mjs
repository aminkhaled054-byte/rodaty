import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10339';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1400);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-let-01';}); await sleep(3200);
const state=()=>{const cards=[...document.querySelectorAll('.steps-body > .step-card')].filter(c=>c.offsetParent&&c.getBoundingClientRect().height>10);
  const n=document.querySelector('.steps-next'); const h=cards[0]?cards[0].querySelector('.step-h'):null;
  return {n:cards.length, head:h?h.textContent.trim().slice(0,28):null, next:n?(n.disabled?'disabled':'enabled'):'none', nextTxt:n?n.textContent.trim().slice(0,12):null, chips:document.querySelectorAll('.wchip').length};};
for (let i=0;i<6;i++){
  console.log('i'+i, JSON.stringify(await p.evaluate(state)));
  await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide, .step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
  await sleep(800);
  await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();});
  await sleep(2000);
}
console.log('final', JSON.stringify(await p.evaluate(state)));
await p.screenshot({path:'/tmp/step4-let-390.png'});
await br.close(); srv.kill();
