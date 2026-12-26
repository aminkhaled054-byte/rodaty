import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9713'],{cwd:'/tmp/rod-rel',stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new'});
for(const [label,base] of [['LOCAL','http://127.0.0.1:9713'],['LIVE','https://hamza.mofawadpro.tech']]){
  const p=await br.newPage(); await p.setViewport({width:360,height:791,isMobile:true,hasTouch:true});
  await p.goto(base+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded',timeout:60000}); await sleep(3500);
  for(let g=0;g<5;g++){ const c=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تمام|يلا/.test(x.textContent||'')&&x.offsetParent!==null); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(700);}
  const home=await p.evaluate(()=>({hosts:document.querySelectorAll('[data-hero3d]').length, canv:document.querySelectorAll('[data-hero3d] canvas').length, screen:(document.querySelector('.screen')||{}).className||'', three:!!window.THREE, hs:!!window.HeroStage}));
  /* مسرح الألعاب */
  await p.evaluate(()=>{location.hash='#/games';}); await sleep(4000);
  const gh=await p.evaluate(()=>({hosts:document.querySelectorAll('[data-hero3d]').length, canv:document.querySelectorAll('[data-hero3d] canvas').length, screen:(document.querySelector('.screen')||{}).className||''}));
  console.log('R '+label+' '+JSON.stringify({home, games:gh}));
  await p.close();
}
await br.close(); srv.kill();
