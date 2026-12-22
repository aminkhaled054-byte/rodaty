import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10511';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1200);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const paths=['direct-hash','reload-step4','fresh-walk'];
for (const W of [[360,640],[390,844]]) {
 for (const mode of paths) {
  const p=await br.newPage(); await p.setViewport({width:W[0],height:W[1],isMobile:true,hasTouch:true});
  try{
    await bootGuest(p,BASE); await sleep(1300);
    await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(4200);
    if(mode==='reload-step4'){ await p.reload({waitUntil:'domcontentloaded'}); await sleep(3800); }
    for(let i=0;i<3;i++){ await p.evaluate(()=>{const n=document.querySelector('.steps-foot .steps-next'); if(n&&!n.disabled) n.click();}); await sleep(1200); }
    const st=await p.evaluate(()=>{const n=document.querySelector('.steps-foot .steps-next'); const g=document.querySelector('.fl-game'); const solved=!!document.querySelector('.fl-card.is-solved'); return {head:[...document.querySelectorAll('.step-card')].filter(x=>x.getBoundingClientRect().height>20).map(x=>(x.querySelector('.step-h')||{}).textContent)[0], gameVis:!!(g&&g.offsetParent&&g.getBoundingClientRect().height>20), solved, d:n?n.disabled:null, lock:n?n.classList.contains('is-locked'):null, txt:n?n.textContent.trim():null};});
    console.log('L'+W[0]+' '+mode+' '+JSON.stringify(st));
  }catch(e){ console.log('L'+W[0]+' '+mode+' ERR '+String(e).slice(0,60)); }
  await p.close();
 }
}
srv.kill(); await br.close(); process.exit(0);
