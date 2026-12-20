import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9231, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2000); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
const routes=['pre-quran/0','pre-numbers/0','pre-colors/1','pre-skills/2','pre-letters/0'];
const rows=[];
for (const r of routes){
  await go(B+'/index.html?t='+Date.now()+'#/dars/'+r);
  await sleep(5000);
  const o = await page.evaluate(()=>{ const t=(document.querySelector('main')||{}).innerText.replace(/\s+/g,' '); const m=t.match(/خطوة\s*[٠-٩0-9]+\s*\/\s*[٠-٩0-9]+/); return {stars:App.state.stars||0, step:m?m[0]:'—'}; });
  rows.push(r+' → '+JSON.stringify(o));
}
console.log(rows.join('\n'));
await br.close(); srv.kill();
