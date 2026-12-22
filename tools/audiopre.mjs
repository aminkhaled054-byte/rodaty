import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='https://hamza.mofawadpro.tech';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const id of ['pre-col-0','pre-num-1','pre-sur-0']) {
  const p=await br.newPage(); p.setDefaultNavigationTimeout(45000);
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  await p.evaluateOnNewDocument(()=>{
    window.__al=[]; window.__pl=[];
    const A=window.Audio;
    window.Audio=function(src){ try{ window.__al.push(String(src)); }catch(e){} return new A(src); };
    window.Audio.prototype=A.prototype;
    const pl=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){ try{ window.__pl.push(String(this.currentSrc||this.src)); }catch(e){} return pl.apply(this,arguments); };
  });
  const logs=[];
  p.on('console',m=>{const t=m.text(); if(/sound|audio|صوت|pre-|Voice|play/i.test(t)) logs.push(t.slice(0,120));});
  await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
  try{ await bootGuest(p,BASE); }catch(e){}
  await sleep(2200);
  await p.evaluate((h)=>{location.hash='#/dars/'+h;}, id).catch(()=>{});
  await sleep(6500);
  const btn=await p.evaluate(()=>{const b=[...document.querySelectorAll('button,.btn')].find(x=>x.offsetParent&&/اسمع|صوت|سمّع/.test(x.textContent||'')); if(!b) return null; const q=b.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2,t:b.textContent.trim().slice(0,14)};}).catch(()=>null);
  if(btn){ await p.mouse.click(btn.x,btn.y); await sleep(2500); }
  const res=await p.evaluate(async (lessonId)=>{
    let idx=null;
    try { idx = await fetch('/assets/sounds/index.json?cb='+Date.now()).then(r=>r.json()); } catch(e) {}
    const keys = idx ? Object.keys(idx).filter(k=>k.startsWith('pre-')) : [];
    return {
      idxType: idx? (Array.isArray(idx)?'array':typeof idx):'null',
      preKeys: keys.length,
      lessonKeys: keys.filter(k=>k.startsWith(lessonId)).slice(0,12),
      audioEls: document.querySelectorAll('audio').length,
      audioLog: (window.__al||[]).slice(-8),
      playLog: (window.__pl||[]).slice(-8),
      soundApi: !!(window.Sound && Sound.play),
      hash: location.hash
    };
  }, id).catch(e=>({err:String(e).slice(0,60)}));
  console.log('L '+id+' '+JSON.stringify({btn, ...res, logs:logs.slice(-5)}));
  await p.close();
}
await br.close(); process.exit(0);
