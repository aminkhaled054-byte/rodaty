import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10047';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const route=process.argv[2]||'#/dars/kg1-ar-letters/0';
for (const [W,H] of [[390,844],[768,1024],[1024,768],[1512,860]]) {
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,110)));
  await bootGuest(p,BASE); await sleep(1400);
  await p.evaluate(r=>{location.hash=r;},route); await sleep(3000);
  const idx=await p.evaluate(()=>[...document.querySelectorAll('.step-card')].findIndex(c=>/شوف الحرف في الكلمات/.test(c.textContent||'')));
  if(idx<0){ console.log(W+'x'+H,'NO CARD'); await p.close(); continue; }
  await p.evaluate(i=>{ try{__lessonSteps.__show(i);}catch(e){} },idx); await sleep(1600);
  const m=await p.evaluate(()=>{
    const tiles=[...document.querySelectorAll('.pos-tile')].map(t=>t.getBoundingClientRect());
    const tabs=document.getElementById('tabs'); const tb=tabs?tabs.getBoundingClientRect():null;
    const lock=document.querySelector('.steps-next'); const lb=lock?lock.getBoundingClientRect():null;
    const card=document.querySelector('.step-pos'); const cb=card?card.getBoundingClientRect():null;
    const ov=(a,b)=>b?(Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top))):0;
    const steps=document.querySelector('.steps');
    return {tiles:tiles.length, tileW:Math.round(tiles[0]?tiles[0].width:0), tileH:Math.round(tiles[0]?tiles[0].height:0),
      firstTop:Math.round(tiles[0]?tiles[0].top:0), lastBottom:Math.round(tiles.length?tiles[tiles.length-1].bottom:0),
      tabTop:tb?Math.round(tb.top):null, lockTop:lb?Math.round(lb.top):null,
      ovTab:tiles.reduce((s,t)=>s+ov(t,tb),0), ovLock:tiles.reduce((s,t)=>s+ov(t,lb),0),
      scrollable: steps? (steps.scrollHeight>steps.clientHeight+2):null,
      cardH: cb?Math.round(cb.height):null, vh:window.innerHeight};
  });
  console.log(W+'x'+H, JSON.stringify(m));
  await p.screenshot({path:`/tmp/pos3-${W}.png`});
  if (W===390){
    const pl=await p.evaluate(async ()=>{
      window.__played=[];
      const orig=Voice.play;
      Voice.play=function(k,o){ try{window.__played.push(String(k));}catch(e){} return orig.call(Voice,k,o); };
      const out=[];
      const tiles=[...document.querySelectorAll('.pos-tile')];
      for (const t of tiles){ window.__played=[]; t.click(); await new Promise(r=>setTimeout(r,500)); out.push({w:t.getAttribute('data-word'), played:window.__played.slice(), cls:t.className}); }
      const se=document.scrollingElement||document.documentElement;
      out.push({pageScrollable: se.scrollHeight>window.innerHeight+2, sh:se.scrollHeight, vh:window.innerHeight});
      return out;
    });
    console.log('CLICK-2', JSON.stringify(pl));
  }
  await p.close();
}
await br.close(); srv.kill();
