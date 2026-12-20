import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9247, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2300); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/dars/pre-letters/1');
await sleep(1200);
const out = await page.evaluate(async ()=>{
  try { BreakCycle.forceBreak(60); } catch(e){}
  await new Promise(r=>setTimeout(r,2200));
  const ov=[...document.querySelectorAll('div')].filter(d=>/نريح عينيك|عينيك ارتاحت/.test(d.textContent||'')&&d.getBoundingClientRect().width>200);
  return {overlays:ov.length, status: window.BreakCycle? BreakCycle.status():'?'};
});
console.log(JSON.stringify(out));
await br.close(); srv.kill();
