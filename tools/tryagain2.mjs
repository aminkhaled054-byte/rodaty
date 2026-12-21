import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9268, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage();
await page.evaluateOnNewDocument(()=>{
  window.__played=[]; window.__ended=[];
  const NA=window.Audio;
  window.Audio=function(src){ const el=new NA(src); window.__lastEl=el; const p=el.play.bind(el);
    el.play=function(){ try{window.__played.push({src:String(src).split('/').pop(),at:Math.round(performance.now())});}catch(e){} return p(); };
    el.addEventListener('ended',function(){ try{window.__ended.push({src:String(src).split('/').pop(),at:Math.round(performance.now())});}catch(e){} });
    return el; };
  window.Audio.prototype=NA.prototype;
});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(2500);
// tap once to unlock audio
await page.evaluate(()=>{ document.body.click(); });
for (let i=0;i<20;i++){ const ok=await page.evaluate(()=>!!(window.Sound&&window.Sound.sfx)); if(ok)break; await sleep(300); }
await sleep(200);
const t0 = Date.now();
await page.evaluate(()=>{ try{ window.Sound.sfx.bad(); }catch(e){ window.__err=String(e); } });
await sleep(1600);
const mid = await page.evaluate(()=>{ const e=window.__lastEl; return e?{src:(e.src||'').split('/').pop(), ct:Math.round(e.currentTime*1000), paused:e.paused, dur:isFinite(e.duration)?Math.round(e.duration*1000):null, vol:e.volume}:null; });
console.log('MID ' + JSON.stringify(mid));
const out = await page.evaluate(()=>({played:window.__played, ended:window.__ended, err:window.__err||null, ver:window.APP_VER||null}));
console.log('RESULT ' + JSON.stringify(out));
await br.close(); srv.kill();
