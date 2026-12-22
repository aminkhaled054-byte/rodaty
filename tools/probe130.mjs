import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9970';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/test/kg1-ar-let-01';}); await sleep(3200);
for(let step=0; step<40; step++){
  const st=await p.evaluate(()=>({done:!!document.querySelector('.ts-cel'),prompt:(document.querySelector('.ts-p')||{}).textContent||'',
    isOrder:!!document.querySelector('.slot, .ts-slot'), tiles:[...document.querySelectorAll('.pool-btn,.ts-opt')].filter(b=>!b.disabled).map(b=>b.innerText.trim())}));
  if(st.done) break;
  if(/رتّب|ترتيب/.test(st.prompt)){
    for(const ch of ['أ','ر','ن','ب']){
      await p.evaluate(c=>{const b=[...document.querySelectorAll('.pool-btn,.ts-opt')].find(x=>!x.disabled&&x.innerText.trim()===c);if(b)b.click();},ch);
      await sleep(450);
    }
  } else {
    await p.evaluate(()=>{const b=[...document.querySelectorAll('.pool-btn,.ts-opt')].find(x=>!x.disabled);if(b)b.click();});
  }
  await sleep(1500);
}
const res=await p.evaluate(()=>({counter:(document.getElementById('star-count')||{}).textContent,
  panel:(document.querySelector('.ts-cel')||{}).innerText.replace(/\n+/g,' | ')||'',stars:(document.querySelectorAll('.ts-cel .stars svg,.ts-cel .stars span').length)}));
console.log('RESULT',JSON.stringify(res).slice(0,400));
await p.screenshot({path:'/tmp/result-final-390.png'});
await br.close(); srv.kill();
