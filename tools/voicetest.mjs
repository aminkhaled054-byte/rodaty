import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='https://hamza.mofawadpro.tech';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const id of ['pre-num-1','pre-col-0','pre-sur-0','pre-let-1']) {
  const p=await br.newPage(); p.setDefaultNavigationTimeout(45000);
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
  try{ await bootGuest(p,BASE); }catch(e){}
  await sleep(2200);
  await p.evaluate((h)=>{location.hash='#/dars/'+h;}, id).catch(()=>{});
  await sleep(5500);
  const r=await p.evaluate(async (lid)=>{
    const out={voice:typeof window.Voice, hasPlay:!!(window.Voice&&Voice.play), hasPick:!!(window.Voice&&Voice.pick), hasLoad:!!(window.Voice&&Voice.loadIndex)};
    try { if(window.Voice&&Voice.loadIndex){ await Voice.loadIndex(); } } catch(e){ out.loadErr=String(e).slice(0,60); }
    try {
      const idx = await fetch('/assets/sounds/index.json?cb='+Date.now()).then(r=>r.json());
      const mine = idx.filter(k=>String(k).indexOf(lid)===0 || String(k).indexOf(lid.replace('pre-',''))===0);
      out.mine = mine.slice(0,8); out.mineCount = mine.length;
      if(window.Voice&&Voice.pick){ out.pick = await Voice.pick([lid, lid+'-intro', lid+'-word']).catch(e=>'ERR:'+String(e).slice(0,40)); }
    } catch(e){ out.idxErr=String(e).slice(0,60); }
    return out;
  }, id).catch(e=>({err:String(e).slice(0,60)}));
  console.log('V '+id+' '+JSON.stringify(r));
  await p.close();
}
await br.close(); process.exit(0);
