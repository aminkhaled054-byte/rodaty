import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9226, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2400); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
const routes=['pre-letters/0','pre-numbers/0','pre-numbers/6','pre-colors/0','pre-skills/0','pre-quran/0'];
const rows=[];
for (const r of routes){
  await go(B+'/index.html?t='+Date.now()+'#/dars/'+r);
  const t = await page.evaluate(()=>{ const m=document.querySelector('main'); const x=(m?m.innerText:''); const mm=x.match(/خطوة\s*[٠-٩0-9]+\s*\/\s*[٠-٩0-9]+/); return mm?mm[0]:'—'; });
  rows.push(r+' → '+t);
}
console.log(rows.join('\n'));
await br.close(); srv.kill();
