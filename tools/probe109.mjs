import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9938';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/dars/kg1-ar-letters/0';}); await sleep(8000);
console.log('COUNT',await p.evaluate(()=>window.__lessonSteps?window.__lessonSteps.__count():-1));
const labels=await p.evaluate(()=>[...document.querySelectorAll('.steps-body .step-node')].map((n,i)=>({i,h:(n.querySelector('.step-h')||{}).textContent||'',opts:n.querySelectorAll('.ts-opt,.rv-opt').length})));
console.log('NODES',JSON.stringify(labels));
for(let i=0;i<labels.length;i++){
  await p.evaluate(k=>{try{window.__lessonSteps.__show(k)}catch(e){}},i); await sleep(1500);
  const n=await p.evaluate(()=>{const v=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
    return [...document.querySelectorAll('.ts-opt,.rv-opt')].filter(v).length});
  console.log('show('+i+') opts',n);
  if(n>0){console.log('QUIZ_AT',i);break;}
}
await br.close(); srv.kill();
