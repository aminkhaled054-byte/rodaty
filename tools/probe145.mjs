import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10005';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{ window.__log=[];
  const hook=()=>{ if(!window.Voice||!window.Voice.play||window.Voice.__h) return false;
    const o=window.Voice.play.bind(window.Voice); window.Voice.play=function(k,op){ window.__log.push(k); return o(k,op); };
    const s=window.Voice.seq?window.Voice.seq.bind(window.Voice):null;
    if(s) window.Voice.seq=function(list,op){ window.__log.push('SEQ:'+list.join(',')); return s(list,op); };
    window.Voice.__h=1; return true; };
  hook(); setInterval(hook,300);
});
await p.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await sleep(3500);
const lid=await p.evaluate(()=>{try{return (window.__lessonSteps&&window.__lessonSteps.id)||(window.App&&App.state&&(App.state.lessonId||App.state.lid))||null}catch(e){return null}});
console.log('LID', lid);
for(const cand of ['#/test/'+lid,'#/test/pre-letters','#/test/kg1-ar-letters','#/test/'+(lid||'x')]){
  await p.evaluate((h)=>{location.hash=h;},cand); await sleep(3000);
  const n=await p.evaluate(()=>document.querySelectorAll('.ts-opt').length);
  console.log('TRY',cand,n); if(n>0) break;
}
const q=await p.evaluate(()=>{const c=document.querySelector('.ts-prompt,.test-q,.card h2,.card p'); return c?c.textContent.trim().slice(0,80):null});
console.log('PROMPT', q);
const opts=await p.evaluate(()=>[...document.querySelectorAll('.ts-opt')].map(b=>b.textContent.trim().slice(0,20)));
console.log('OPTS', JSON.stringify(opts));
// click each option until one is wrong
for(let i=0;i<opts.length;i++){
  const r=await p.evaluate((i)=>{const bs=[...document.querySelectorAll('.ts-opt')]; if(!bs[i])return null; bs[i].click(); return bs[i].textContent.trim().slice(0,20);},i);
  await sleep(3000);
  const st=await p.evaluate(()=>({log:window.__log.slice(),strip:(document.querySelector('.ts-fb,.wrong-strip')||{}).textContent||''}));
  if(st.log.some(k=>k.includes('wrong'))){ console.log('CLICKED',r); console.log('LOG',JSON.stringify(st.log)); console.log('STRIP',st.strip.trim().slice(0,90)); break; }
}
await br.close(); srv.kill();
