import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10007';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await sleep(2000);
await p.evaluate(()=>{ location.hash='#/test/kg1-ar-let-01'; }); await sleep(4500);
// drive to the name question (index 2) by answering wrong on each until prompt matches
for(let k=0;k<6;k++){
  const st=await p.evaluate(()=>({p:(document.querySelector('.ts-p')||{}).textContent||'', n:document.querySelectorAll('.ts-opt').length}));
  if(/اسم الحرف/.test(st.p)) break;
  await p.evaluate(()=>{const b=document.querySelector('.ts-opt'); if(b) b.click();});
  await sleep(1200);
  await p.evaluate(()=>{const n=document.querySelector('.ts-next,.steps-next'); if(n) n.click();});
  await sleep(1200);
}
const q=await p.evaluate(()=>({p:(document.querySelector('.ts-p')||{}).textContent||'', opts:[...document.querySelectorAll('.ts-opt')].map(b=>b.textContent.trim().slice(0,10))}));
console.log('Q', JSON.stringify(q));
const pre=await p.evaluate(()=>{
  // check warmed elements have sources
  return [...document.querySelectorAll('.ts-opt')].map(b=>b.textContent.trim().slice(0,10));
});
await p.evaluate(()=>{ window.__srcs=[]; const o=window.Voice.play.bind(window.Voice);
  window.Voice.play=function(k,op){ const r=o(k,op); setTimeout(()=>{try{window.__srcs.push(k+'|'+(window.__voiceAudio&&window.__voiceAudio.currentSrc||'').split('/').pop().slice(0,40))}catch(e){}},120); return r; }; });
await p.evaluate(()=>{const bs=[...document.querySelectorAll('.ts-opt')]; const w=bs.find(b=>!/أَلِف/.test(b.textContent)); (w||bs[0]).click();});
await sleep(7000);
console.log('SRCS', JSON.stringify(await p.evaluate(()=>window.__srcs)));
await br.close(); srv.kill();
