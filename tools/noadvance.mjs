import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9237, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
await page.evaluateOnNewDocument(()=>{ const iv=setInterval(()=>{ if(window.Voice&&Voice.play&&!Voice.play.__b){ Voice.play=function(){ return Promise.reject(new Error('blocked')); }; Voice.play.__b=1; clearInterval(iv);} },20); });
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
for (const r of ['pre-numbers/4','pre-colors/2','pre-quran/1']) {
  await go(B+'/index.html?t='+Date.now()+'#/dars/'+r);
  await sleep(4000);
  const o = await page.evaluate(()=>{ const b=document.querySelector('button.btn.sun.wide.steps-next'); return {step:((document.querySelector('.stp-n')||{}).textContent||'').trim(), nextEnabled: b? !b.disabled : 'none', stars:App.state.stars||0}; });
  console.log(r+' → '+JSON.stringify(o));
}
await br.close(); srv.kill();
