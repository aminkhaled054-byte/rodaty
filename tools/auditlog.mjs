import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10933';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1000);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const p=await br.newPage();
await p.evaluateOnNewDocument(()=>{
  window.__log=[]; window.__t0=performance.now();
  const name=s=>String(s||'').split('/').pop().split('?')[0];
  const op=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
    const el=this;
    try{ window.__log.push({t:Math.round(performance.now()-window.__t0), f:name(el.currentSrc||el.src), ev:'play', how:(new Error()).stack.split('\n')[2].trim().slice(0,60)}); }catch(e){}
    return op.apply(el,arguments);
  };
  const opause=HTMLMediaElement.prototype.pause;
  HTMLMediaElement.prototype.pause=function(){
    try{ if(!this.paused) window.__log.push({t:Math.round(performance.now()-window.__t0), f:name(this.currentSrc||this.src), ev:'pause'}); }catch(e){}
    return opause.apply(this,arguments);
  };
  try{
    const OV=window.Voice;
    Object.defineProperty(window,'Voice',{configurable:true,get(){return OV;},set(v){
      if(v&&v.play&&!v.__wrapped){ const o=v.play; v.play=function(k,o2){ try{ window.__log.push({t:Math.round(performance.now()-window.__t0), f:'Voice.play:'+k, ev:'call'}); }catch(e){} return o.apply(v,arguments); }; v.__wrapped=1; }
      if(v&&v.seq&&!v.__wrapped2){ const o=v.seq; v.seq=function(keys,o2){ try{ window.__log.push({t:Math.round(performance.now()-window.__t0), f:'Voice.seq:'+JSON.stringify(keys), ev:'call'}); }catch(e){} return o.apply(v,arguments); }; v.__wrapped2=1; }
      Object.defineProperty(window,'Voice',{configurable:true,writable:true,value:v});
    }});
  }catch(e){}
});
await p.setViewport({width:360,height:720,deviceScaleFactor:3,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{window.__log.length=0; window.__t0=performance.now(); location.hash='#/dars/kg1-ar-letters/0';});
await sleep(7000);
console.log('STEP1 '+JSON.stringify(await p.evaluate(()=>window.__log)));
await p.evaluate(()=>{window.__log.length=0; window.__t0=performance.now(); const d=document.querySelector('.steps-dots .step-dot[data-step="2"]'); if(d) d.click();});
await sleep(6000);
console.log('STEP2 '+JSON.stringify(await p.evaluate(()=>window.__log)));
await p.evaluate(()=>{window.__log.length=0; window.__t0=performance.now();});
const box=await p.evaluate(()=>{const m=document.querySelector('.mic-round,.mic-btn,.mic-wrap button'); if(!m) return null; const r=m.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2];});
if(box){ await p.mouse.click(box[0],box[1]); }
await sleep(6500);
console.log('MIC '+JSON.stringify(await p.evaluate(()=>window.__log)));
console.log('ENGINE '+JSON.stringify(await p.evaluate(()=>({eng:window.__asrEngine||null, last:window.__micLast||null}))));
srv.kill(); await br.close(); process.exit(0);
