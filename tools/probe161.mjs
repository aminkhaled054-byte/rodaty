import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10021';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await bootGuest(p,BASE); await sleep(1800);
await p.evaluate(()=>{ window.__log=[]; const o=window.Voice.play.bind(window.Voice); window.Voice.play=function(k,op){ window.__log.push(k); return o(k,op); };
  if(window.Voice.seq){ const s=window.Voice.seq.bind(window.Voice); window.Voice.seq=function(l,op){ window.__log.push('SEQ:'+l.join('>')); return s(l,op); }; } });
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3500);
await p.evaluate(()=>{ window.__log=[]; window.__posDbg=null; });
// نعتبر الخطوات اللي فاتت خلصت ونفتح خطوة «شوف الحرف في الكلمات» بالطريقة الحقيقية للكومبوننت
await p.evaluate(()=>{ try{ const w=window.__lessonSteps; const n=w.__count(); for(let k=0;k<n;k++){ try{ w.__complete(k); }catch(e){} } w.__show(n-1); }catch(e){} });
await sleep(2000);
console.log('AT_POS', await p.evaluate(()=>{const c=document.querySelector('.step-pos'); return c?{ok:true,try:c.getAttribute('data-try'),h:c.offsetHeight,said:c.__said||null}:{ok:false}}));
await sleep(1800);
console.log('STEP4_PLAY', JSON.stringify(await p.evaluate(()=>window.__log)));
console.log('POSDBG', JSON.stringify(await p.evaluate(()=>window.__posDbg||null)));
const hear=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/اسمع تاني/.test(x.textContent)); return b?b.textContent.trim():null});
console.log('HEAR_BTN', hear);
const dbg=await p.evaluate(()=>{
  const out={};
  try{
    const keys=Object.keys(window).filter(k=>/LESSON|CURRIC|KG1/i.test(k)).slice(0,8);
    out.globals=keys;
    const L=window.AR_LESSONS_KG1||window.LESSONS_KG1||null;
    const arr=Array.isArray(L)?L:(L&&L.lessons)||null;
    if(arr){ const l=arr.find(x=>x&&x.id==='kg1-ar-let-01'); out.say=L&&l&&l.game&&l.game.find&&l.game.find.say_key||null; }
  }catch(e){out.err=String(e);}
  const b=document.querySelector('.step-pos .step-hear');
  out.btn=!!b; out.btnSay=b?b.getAttribute('data-say'):null;
  return out;
});
console.log('DBG', JSON.stringify(dbg));
const clickRes=await p.evaluate(()=>{
  window.__log=[];
  const b=document.querySelector('.step-pos .step-hear');
  const out={hasOnclick:!!(b&&b.onclick)};
  try { if(b&&b.onclick) b.onclick(new MouseEvent('click')); } catch(e){ out.err=String(e); }
  out.logAfter=window.__log.slice();
  try { window.Voice.play('ar-kg1-l01',{}); } catch(e2){ out.err2=String(e2); }
  out.logAfterDirect=window.__log.slice();
  return out;
});
console.log('CLICKRES', JSON.stringify(clickRes));
await sleep(1500);
console.log('HEAR_PLAY', JSON.stringify(await p.evaluate(()=>window.__log)));
await p.screenshot({path:'/tmp/step4-390.png'});
await br.close(); srv.kill();
