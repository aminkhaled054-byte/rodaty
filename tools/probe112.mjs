import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9942';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/dars/kg1-ar-letters/0';}); await sleep(4000);
await p.evaluate(()=>{try{window.__lessonSteps.__show(2)}catch(e){}}); await sleep(1500);
const m=await p.evaluate(()=>{
  const w=document.querySelector('.steps');
  const kids=[...w.children].map(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);
    return {cls:e.className,top:Math.round(r.top),h:Math.round(r.height),order:cs.order,disp:cs.display,pos:cs.position}});
  return {locks:document.querySelectorAll('.steps-lock').length,kids,wcls:w.className,wdisp:getComputedStyle(w).display,wdir:getComputedStyle(w).flexDirection};
});
console.log(JSON.stringify(m,null,0).slice(0,1200));
await br.close(); srv.kill();
