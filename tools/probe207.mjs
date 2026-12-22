import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10325';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1300);
await p.evaluate(()=>{location.hash='#/dars/kg1-adab2/11';}); await sleep(2600);
const walk=()=>{const c=document.querySelector('.step-card'); if(!c) return null; const out=[]; let e=c;
  while(e && e.tagName!=='BODY'){const s=getComputedStyle(e); const b=e.getBoundingClientRect();
    out.push({tag:e.tagName.toLowerCase()+'.'+String(e.className||'').split(' ').slice(0,3).join('.'), h:Math.round(b.height), top:Math.round(b.top), disp:s.display, jc:s.justifyContent, flex:s.flex, minH:s.minHeight}); e=e.parentElement;}
  return out;};
console.log('STEP1', JSON.stringify(await p.evaluate(walk)));
for (let st=2; st<=4; st++){
  await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide')].find(b=>b.getBoundingClientRect().height>10); if(g) g.click();});
  await sleep(1200);
  const moved=await p.evaluate(()=>{ const n=document.querySelector('.steps-next'); if(n&&!n.disabled){n.click(); return true;} return false; });
  if(!moved){ await sleep(9000); await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); }
  await sleep(1800);
  console.log('STEP'+st, JSON.stringify(await p.evaluate(walk)));
}
await br.close(); srv.kill();
