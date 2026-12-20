import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9233, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2200); }
await go(B+'/index.html?t='+Date.now());
await page.evaluate(()=>{ localStorage.clear();
  const v2={profiles:[{id:'pmxMALEK',name:'مالك',stars:31}],currentId:'pmxMALEK'};
  localStorage.setItem('rodaty_v2',JSON.stringify(v2));
  localStorage.setItem('rodaty_stars_pmxMALEK','1');
  localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''}));
});
await go(B+'/index.html?t='+Date.now()+'#/home');
const out = await page.evaluate(()=>{ const v2=JSON.parse(localStorage.getItem('rodaty_v2')||'{}');
  return {record:(v2.profiles[0]||{}).stars, key:localStorage.getItem('rodaty_stars_pmxMALEK'), state:App.state.stars,
          header:((document.getElementById('star-count')||{}).textContent||'').trim()}; });
console.log(JSON.stringify(out));
await br.close(); srv.kill();
