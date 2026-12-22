import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='11011';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(900);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--mute-audio']});
const p=await br.newPage();
await p.setViewport({width:360,height:791,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1500);
const stepTitle=()=>p.evaluate(()=>(document.querySelector('.step-h')||{}).textContent||'');
const hash=()=>p.evaluate(()=>location.hash);
const back=async()=>{ await p.evaluate(()=>{const b=document.getElementById('btn-back'); if(b) b.click();}); await sleep(1400); };

await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(4000);
console.log('lesson start:', await hash(), '|', await stepTitle());
await p.evaluate(()=>{const d=document.querySelector('.steps-dots .step-dot[data-step="2"]'); if(d)d.click();}); await sleep(1800);
console.log('at step3:', await hash(), '|', await stepTitle());
await back(); console.log('back1:', await hash(), '|', await stepTitle());
await back(); console.log('back2:', await hash(), '|', await stepTitle());
await back(); console.log('back3:', await hash(), '|', await stepTitle());

// الألعاب
await p.evaluate(()=>{location.hash='#/games';}); await sleep(2000);
await p.evaluate(()=>{const c=[...document.querySelectorAll('a.game-card')][0]; if(c)c.click();}); await sleep(2200);
console.log('game:', await hash());
await back(); console.log('game-back:', await hash());

// العدّاد: فتح درسين من غير لعب
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2500);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/1';}); await sleep(2500);
await p.evaluate(()=>{location.hash='#/book/kg1-ar-letters';}); await sleep(2000);
console.log('progress:', JSON.stringify(await p.evaluate(()=>({txt:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,140),
  learned:Object.keys((window.App&&App.state&&App.state.learned)||{}).filter(k=>k.indexOf('dars_')===0).length}))));
console.log('navstack:', await p.evaluate(()=>window.Nav&&Nav.stack?Nav.stack.length:'none'));
await br.close(); srv.kill();
