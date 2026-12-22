import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10811';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1000);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
for (const [W,H,TB,TAG] of [[390,844,56,'a390'],[360,780,80,'a360']]) {
  const p=await br.newPage();
  await p.evaluateOnNewDocument((tb)=>{
    try{ Object.defineProperty(window.visualViewport,'height',{configurable:true,get:()=>window.innerHeight-tb}); }catch(e){}
    window.__tts=0; window.__aud=[];
    try{ const o=window.speechSynthesis.speak.bind(window.speechSynthesis); window.speechSynthesis.speak=function(u){ window.__tts++; window.__ttsTxt=(u&&u.text)||''; return o(u); }; }catch(e){}
    const OA=window.Audio;
    window.Audio=function(src){ window.__aud.push(String(src||'').slice(-40)); const a=new OA(src); return a; };
    window.Audio.prototype=OA.prototype;
  },TB);
  await p.setViewport({width:W,height:H,isMobile:true,hasTouch:true});
  await bootGuest(p,BASE); await sleep(1200);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(5000);
  await p.evaluate(()=>{window.__tts=0; window.__aud=[];});
  // دوس «اسمع تاني» بالمسار الحقيقي
  const clicked=await p.evaluate(()=>{
    const b=[...document.querySelectorAll('.say-again,.step-card button')].filter(x=>x.offsetParent)[0];
    if(!b) return null; b.click(); return b.textContent.trim().slice(0,14);
  });
  await sleep(2500);
  const g=await p.evaluate(()=>{
    const R=e=>{if(!e)return null;const q=e.getBoundingClientRect();return [Math.round(q.top),Math.round(q.bottom),Math.round(q.height)];};
    const t=document.querySelector('.step-h'); const pic=document.querySelector('.sa-pic');
    const img=document.querySelector('.sa-pic img');
    const vvh=window.visualViewport.height;
    const nx=document.querySelector('.steps-next');
    return {tts:window.__tts, ttsTxt:window.__ttsTxt||'', audioCalls:window.__aud.length,
      audio:window.__aud.slice(0,4), title:R(t), pic:R(pic), img:R(img),
      imgInsidePic: img&&pic ? (img.getBoundingClientRect().top>=pic.getBoundingClientRect().top-1 && img.getBoundingClientRect().bottom<=pic.getBoundingClientRect().bottom+1):null,
      card:R(document.querySelector('.letter-page .step-card')), below: nx?Math.round(nx.getBoundingClientRect().bottom-vvh):null,
      obj: img?getComputedStyle(img).objectFit:null,
      fit:window.__picFit||null,
      whiteBottom:(()=>{const c=document.querySelector('.letter-page .step-card'); if(!c) return null;
        const kids=[...c.querySelectorAll('*')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height>4);
        let last=0; kids.forEach(e=>{const b=e.getBoundingClientRect().bottom; if(b>last) last=b;});
        return Math.round(c.getBoundingClientRect().bottom-last);})(),
      letter:(()=>{const l=document.querySelector('.sa-letter-card'); if(!l) return null; const r=l.getBoundingClientRect(); return [Math.round(r.top),Math.round(r.bottom)];})()};
  });
  console.log(TAG+' clicked='+clicked+' '+JSON.stringify(g));
  await p.screenshot({path:`/tmp/${TAG}.png`});
  await p.close();
}
srv.kill(); await br.close(); process.exit(0);
