import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10335';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const [W,H] of [[390,844],[1024,768]]) {
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  await bootGuest(p,BASE); await sleep(1400);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-let-01';}); await sleep(3200);
  let found=false;
  for (let i=0;i<7;i++){
    const vis=await p.evaluate(()=>{const c=document.querySelector('.step-pos'); return !!(c && c.getBoundingClientRect().height>20 && c.offsetParent);});
    if(vis){found=true;break;}
    await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide, .step-card .btn.teal')].find(b=>b.getBoundingClientRect().height>10); if(g) g.click();});
    await sleep(900);
    const moved=await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled){n.click(); return true;} return false;});
    if(!moved){ await sleep(9000); await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); }
    await sleep(1500);
  }
  const r=await p.evaluate(()=>({stepPos:document.querySelectorAll('.step-pos').length,
    wchip:document.querySelectorAll('.wchip').length, blkW:document.querySelectorAll('.blk-words').length,
    chipsTxt:[...document.querySelectorAll('.wchip')].map(e=>e.textContent.trim()),
    posCardTxt:(document.querySelector('.step-pos')||{}).innerText?.replace(/\s+/g,' ').slice(0,150)}));
  console.log(`${W}x${H} found=${found}`, JSON.stringify(r));
  if(W===390) await p.screenshot({path:'/tmp/step4-let-390.png'});
  await p.close();
}
await br.close(); srv.kill();
