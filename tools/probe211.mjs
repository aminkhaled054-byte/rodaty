import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10333';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1300);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-let-01';}); await sleep(3000);
for (let st=1; st<=3; st++){
  await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide')].find(b=>b.getBoundingClientRect().height>10); if(g) g.click();});
  await sleep(1000);
  const moved=await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled){n.click(); return true;} return false;});
  if(!moved){ await sleep(9000); await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); }
  await sleep(1600);
}
const r=await p.evaluate(()=>({pos3:document.querySelectorAll('.pos3:not(.is-off)').length, off:document.querySelectorAll('.pos3.is-off').length,
  card:[...document.querySelectorAll('.steps-body > .step-card')].filter(c=>c.getBoundingClientRect().height>1).map(c=>[c.className.slice(0,30),Math.round(c.getBoundingClientRect().height)]),
  txt:(document.querySelector('.steps-body')||{}).innerText?.slice(0,160)}));
console.log(JSON.stringify(r));
await p.screenshot({path:'/tmp/step4-let-390.png'});
await br.close(); srv.kill();
