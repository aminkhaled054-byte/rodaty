import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10041';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:1024,height:768});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,110)));
await bootGuest(p,BASE); await sleep(1500);
const route=process.argv[2]||'#/dars/pre-letters/0';
await p.evaluate(r=>{location.hash=r;},route); await sleep(3500);
const inv=await p.evaluate(()=>({
  steps:(window.__lessonSteps&&__lessonSteps.__count)?__lessonSteps.__count():null,
  cards:[...document.querySelectorAll('.step-card')].map((c,i)=>({i:i+1,h:(c.querySelector('.step-h')||{}).textContent||'',hasHost:!!c.querySelector('.ge-host')}))
}));
console.log('INV', JSON.stringify(inv));
// نمشي على الخطوات ونشوف اللعبة بتحمّل ولا لأ
const n=inv.cards.length;
for (let i=0;i<n;i++){
  await p.evaluate(i=>{ try{ __lessonSteps.__show(i); }catch(e){} },i); await sleep(900);
  const st=await p.evaluate(i=>{ const c=document.querySelectorAll('.step-card')[i]; if(!c) return null;
    const h=c.querySelector('.ge-host');
    return {i:i+1, host:h?(h.childElementCount+'/'+h.innerText.replace(/\s+/g,' ').trim().slice(0,60)):null,
      title:(document.querySelector('.steps')||{}).className||''};
  },i);
  console.log('STEP', JSON.stringify(st));
}
await p.screenshot({path:'/tmp/pre-let-0-steps.png'});
await br.close(); srv.kill();
