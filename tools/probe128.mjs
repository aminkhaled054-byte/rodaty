import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9967';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{window.__toast=[];new MutationObserver(()=>{const t=document.querySelector('.voice-toast.is-on');if(t)window.__toast.push(t.textContent)}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});});
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/test/kg1-ar-let-01';}); await sleep(3200);
const log=[];
for(let step=0; step<26; step++){
  const st=await p.evaluate(()=>({done:!!document.querySelector('.ts-cel'),counter:(document.getElementById('star-count')||{}).textContent,
    head:(document.querySelector('.ts-q .ts-p')||{}).textContent||''}));
  if(st.done) break;
  const clicked=await p.evaluate(()=>{
    const q=document.querySelector('.ts-q'); if(!q) return null;
    const opts=[...q.querySelectorAll('.ts-opt')].filter(o=>!o.disabled);
    if(!opts.length) return null;
    opts[0].click(); return opts[0].innerText.trim().slice(0,14);
  });
  await sleep(1200);
  const after=await p.evaluate(()=>({ok:!!document.querySelector('.ts-fb.ok'),counter:(document.getElementById('star-count')||{}).textContent}));
  log.push({clicked,counter:after.counter,ok:after.ok});
  await sleep(700);
}
const res=await p.evaluate(()=>({counter:(document.getElementById('star-count')||{}).textContent,
  panel:(document.querySelector('.ts-cel')||{}).innerText||'',toasts:window.__toast.slice(0,5)}));
console.log('STEPS',JSON.stringify(log).slice(0,400));
console.log('RESULT',JSON.stringify(res).slice(0,400));
await p.screenshot({path:'/tmp/test-result-final-390.png'});
await br.close(); srv.kill();
