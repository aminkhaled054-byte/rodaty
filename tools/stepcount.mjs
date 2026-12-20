import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9234, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
for (const r of ['pre-numbers/0','pre-colors/0','pre-quran/0']) {
  await go(B+'/index.html?t='+Date.now()+'#/dars/'+r);
  const samples=[];
  for (const w of [200,500,1000,3000,6000]) {
    await sleep(w - (samples.length? [200,500,1000,3000,6000][samples.length-1] : 0));
    samples.push(await page.evaluate(()=>{ const m=(document.querySelector('.stp-n')||{}).textContent||'—'; return m.replace(/\s+/g,''); }));
  }
  console.log(r+' → '+samples.join(' | '));
}
await br.close(); srv.kill();
