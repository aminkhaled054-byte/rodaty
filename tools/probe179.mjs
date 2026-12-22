import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10043';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const route=process.argv[2]||'#/dars/kg1-ar-letters/0';
for (const [W,H] of [[390,844],[1024,768]]) {
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,110)));
  await bootGuest(p,BASE); await sleep(1400);
  await p.evaluate(r=>{location.hash=r;},route); await sleep(3200);
  const info=await p.evaluate(()=>{
    const cards=[...document.querySelectorAll('.step-card')];
    const i=cards.findIndex(c=>/شوف الحرف في الكلمات/.test(c.textContent||''));
    return {n:cards.length, posIdx:i, text:i>=0?cards[i].innerText.replace(/\n+/g,' | ').slice(0,300):null};
  });
  console.log(W+'x'+H, JSON.stringify(info));
  if (info.posIdx>=0) {
    await p.evaluate(i=>{ try{__lessonSteps.__show(i);}catch(e){} },info.posIdx); await sleep(1800);
    const tiles=await p.evaluate(()=>[...document.querySelectorAll('.pos-tile')].map(t=>({w:t.getAttribute('data-word'),cls:t.className,clip:t.__clip||null,rect:(r=>[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)])(t.getBoundingClientRect())})));
    console.log('TILES', JSON.stringify(tiles));
    await p.screenshot({path:`/tmp/pos-card-${W}.png`,fullPage:false});
  }
  await p.close();
}
await br.close(); srv.kill();
