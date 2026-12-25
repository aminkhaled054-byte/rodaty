import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9506;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('node',['tools/serve-h2.mjs',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(1200);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required'],headless:'new',acceptInsecureCerts:true});
const page=await br.newPage(); await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
const cdp=await page.createCDPSession(); await cdp.send('Network.enable');
await page.emulateNetworkConditions({offline:false,download:1.6*1024*1024/8,upload:750*1024/8,latency:150});
/* نمنع التحميل المسبق بتاع التطبيق عشان نقيس كليب بارد فعلاً */
let blockPraise=true;
await page.setRequestInterception(true);
page.on('request',r=>{ if(blockPraise && /praise-generic-\d\.mp3/.test(r.url())) { r.abort(); return; } r.continue(); });
await page.goto('https://172.20.99.233:'+PORT+'/index.html',{waitUntil:'load',timeout:45000}); blockPraise=false;
await sleep(1500);
const r=await page.evaluate(()=>new Promise(res=>{
  const out=[]; let n=0;
  ['praise-generic-1','praise-generic-2','praise-generic-3','praise-generic-4'].forEach(k=>{
    const t0=performance.now(); const a=new Audio('assets/sounds/'+k+'.mp3'); a.preload='auto';
    const done=()=>{ out.push({k, ms:Math.round(performance.now()-t0)}); if(++n===4) res(out); };
    a.addEventListener('canplaythrough',done,{once:true}); a.addEventListener('error',done,{once:true});
    setTimeout(done,8000); a.load();
  });
}));
console.log('COLD_PRAISE_LATENCY', JSON.stringify(r));
await br.close(); srv.kill();
