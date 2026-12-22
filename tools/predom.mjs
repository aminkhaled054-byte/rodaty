import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='https://hamza.mofawadpro.tech';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const id of ['pre-col-0','pre-let-1']) {
  const p=await br.newPage(); p.setDefaultNavigationTimeout(45000);
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  const logs=[]; p.on('console',m=>logs.push(m.text().slice(0,80)));
  await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
  try{ await bootGuest(p,BASE); }catch(e){}
  await sleep(2200);
  await p.evaluate((h)=>{location.hash='#/dars/'+h;}, id).catch(()=>{});
  await sleep(6000);
  const r=await p.evaluate(()=>{
    const scr=document.querySelector('.screen');
    return {
      screenCls: scr?scr.className.slice(0,60):null,
      heads:[...document.querySelectorAll('.step-h,.pb-h,.step-card .step-h')].map(x=>x.textContent.trim()).slice(0,8),
      btns:[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>({t:b.textContent.trim().slice(0,18),c:(b.className||'').slice(0,34)})).slice(0,12),
      pb:!!document.querySelector('.pb-wrap,.pre-book,.pb-page'),
      classes:[...new Set([...document.querySelectorAll('[class]')].map(e=>String(e.className).split(' ')[0]))].slice(0,25)
    };
  }).catch(e=>({err:String(e).slice(0,50)}));
  console.log('D '+id+' '+JSON.stringify({...r, logs:logs.filter(l=>/voice|audio|listen|word|clip/i.test(l)).slice(-6)}));
  await p.close();
}
await br.close(); process.exit(0);
