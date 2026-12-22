import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='https://hamza.mofawadpro.tech';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const id of ['pre-let-1','pre-skl-0']) {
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
  await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
  try{ await bootGuest(p,BASE); }catch(e){}
  await sleep(2200);
  await p.evaluate((h)=>{location.hash='#/dars/'+h;}, id).catch(()=>{});
  await sleep(6000);
  const before=await p.evaluate(()=>({al:(window.__al||[]).slice(-4), pl:(window.__pl||[]).slice(-3)}));
  const btns=await p.evaluate(()=>[...document.querySelectorAll('button,.btn')].filter(b=>b.offsetParent).map(b=>({t:b.textContent.trim().slice(0,16), c:(b.className||'').slice(0,30), k:b.getAttribute('data-key')||b.getAttribute('data-audio')||null})).slice(0,8));
  const say=await p.evaluate(()=>{const b=[...document.querySelectorAll('button,.btn')].find(x=>x.offsetParent&&/اسمع/.test(x.textContent||'')); if(!b) return null; const q=b.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2,t:b.textContent.trim().slice(0,16),c:(b.className||'').slice(0,40)};});
  if(say){ await p.mouse.click(say.x,say.y); await sleep(2500); }
  const after=await p.evaluate(()=>({al:(window.__al||[]).slice(-6), pl:(window.__pl||[]).slice(-4), audioEls:document.querySelectorAll('audio').length}));
  console.log('R '+id+' '+JSON.stringify({before,btns,say,after}));
  await p.close();
}
await br.close(); process.exit(0);
