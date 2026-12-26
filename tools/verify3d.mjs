import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9712, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/tmp/rod-rel',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new'});
for(const mode of ['fast','slow3g']){
  const p=await br.newPage(); await p.setViewport({width:360,height:791,isMobile:true,hasTouch:true});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,80)));
  if(mode==='slow3g'){ const c=await p.target().createCDPSession(); await c.send('Network.enable');
    await c.send('Network.emulateNetworkConditions',{offline:false,latency:300,downloadThroughput:400*1024/8,uploadThroughput:400*1024/8}); }
  const t0=Date.now();
  await p.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded',timeout:90000});
  for(let g=0;g<5;g++){ const c=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تمام|يلا/.test(x.textContent||'')&&x.offsetParent!==null); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(800);}
  let host=0, canvas=0, ms=null;
  for(let i=0;i<60;i++){
    const o=await p.evaluate(()=>{const hs=[...document.querySelectorAll('[data-hero3d]')];
      return {hosts:hs.length, canv:hs.filter(h=>h.querySelector('canvas')).length,
        hs1:hs.filter(h=>h.getAttribute('data-hs')==='1').length,
        three:!!window.THREE, hs:!!window.HeroStage, screen:(document.querySelector('.screen')||{}).className||''};});
    host=o.hosts; canvas=o.canv;
    if(o.canv>0){ ms=Date.now()-t0; break; }
    if(i===3) console.log(mode+' early '+JSON.stringify(o));
    await sleep(1000);
  }
  const fin=await p.evaluate(()=>({hosts:document.querySelectorAll('[data-hero3d]').length,
    canv:document.querySelectorAll('[data-hero3d] canvas').length, three:!!window.THREE, hs:!!window.HeroStage,
    screen:(document.querySelector('.screen')||{}).className||''}));
  console.log('3D '+mode+' '+JSON.stringify({canvasAt:ms, total_ms:Date.now()-t0, ...fin, errs:errs.slice(0,2)}));
  await p.close();
}
await br.close(); srv.kill();
