import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9227, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
const errs=[]; page.on('pageerror',e=>errs.push(String(e).slice(0,120)));
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2200); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/home');
const res=[];
for (const idx of [0,1,2,0]) {
  // من الرئيسية: تنقّل داخلي
  await page.evaluate((i)=>{ location.hash='#/dars/pre-letters/'+i; }, idx);
  await sleep(1800);
  const t = await page.evaluate(()=>{ const m=document.querySelector('main'); const x=(m?m.innerText:''); const mm=x.match(/خطوة\s*[٠-٩0-9]+\s*\/\s*[٠-٩0-9]+/); return {step:mm?mm[0]:'—', gt: typeof window.GuidedTrace}; });
  res.push({idx, ...t});
  await page.evaluate(()=>{ location.hash='#/lessons'; }); await sleep(900);
}
console.log(JSON.stringify({res, errs:errs.slice(0,3)}));
await br.close(); srv.kill();
