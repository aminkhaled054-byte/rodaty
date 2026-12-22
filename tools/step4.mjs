import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10955';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(900);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
for (const [W,H,TB,TAG] of [[360,720,0,'s4-360'],[390,844,56,'s4-390']]) {
  const p=await br.newPage();
  await p.evaluateOnNewDocument((tb)=>{try{Object.defineProperty(window.visualViewport,'height',{configurable:true,get:()=>window.innerHeight-tb});}catch(e){}},TB);
  await p.setViewport({width:W,height:H,deviceScaleFactor:3,isMobile:true,hasTouch:true});
  try{
    await bootGuest(p,BASE); await sleep(1200);
    await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(5200);
    const before=await p.evaluate(()=>{const on=[...document.querySelectorAll('.steps-dots .step-dot')].findIndex(d=>d.classList.contains('is-on')); return {on, n:document.querySelectorAll('.steps-dots .step-dot').length};});
    await p.evaluate(()=>{const d=document.querySelector('.steps-dots .step-dot[data-step="2"]'); if(d) d.click();});
    await sleep(1800);
    const after=await p.evaluate(()=>{const on=[...document.querySelectorAll('.steps-dots .step-dot')].findIndex(d=>d.classList.contains('is-on'));
      const vis=[...document.querySelectorAll('.letter-page .step-card')].filter(x=>x.offsetParent).map(x=>((x.querySelector('.step-h')||{}).textContent||'').slice(0,12));
      return {on, vis};});
    console.log(TAG+' DOTS '+JSON.stringify({before,after}));
    for (let k=4;k>=1;k--){
      const ok=await p.evaluate((kk)=>{const d=document.querySelector('.steps-dots .step-dot[data-step="'+kk+'"]'); if(!d) return false; d.click(); return true;},k);
      if(ok){ await sleep(2500); const t=await p.evaluate(()=>{const c=[...document.querySelectorAll('.letter-page .step-card')].filter(x=>x.offsetParent)[0]; return c?((c.querySelector('.step-h')||{}).textContent||''):'';});
        if(/٤/.test(t)) break; }
    }
    await sleep(1500);
    const g=await p.evaluate(()=>{
      const R=e=>{const q=e.getBoundingClientRect();return [Math.round(q.top),Math.round(q.bottom),Math.round(q.height),Math.round(q.width)];};
      const cards=[...document.querySelectorAll('.fl-card')].filter(x=>x.offsetParent);
      const imgs=[...document.querySelectorAll('.fl-card img')].filter(x=>x.offsetParent);
      const step=[...document.querySelectorAll('.letter-page .step-card')].filter(x=>x.offsetParent)[0];
      return {step:step?((step.querySelector('.step-h')||{}).textContent||''):'', stepBox:step?R(step):null,
        nCards:cards.length, cards:cards.map(R), imgs:imgs.map(R),
        body:R(document.querySelector('.steps-body')), foot:R(document.querySelector('.steps-foot'))};
    });
    console.log(TAG+' '+JSON.stringify(g));
    await p.screenshot({path:'/tmp/'+TAG+'.png'});
  }catch(e){ console.log(TAG+' ERR '+String(e).slice(0,90)); }
  await p.close();
}
srv.kill(); await br.close(); process.exit(0);
