import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9219, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
const errs=[]; page.on('pageerror',e=>errs.push(String(e).slice(0,160)));
async function go(url){ try{ await page.goto(url,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2500); }
await go(B+'/index.html?t='+Date.now());
try { await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); } catch(e){ console.log('set failed', String(e).slice(0,80)); }
await go(B+'/index.html?t='+Date.now()+'#/dars/pre-letters/0');
let out={};
for (let i=0;i<3;i++){
  try { out = await page.evaluate(()=>{ const m=document.querySelector('main'); return {hash:location.hash, nodes:document.querySelectorAll('main *').length, text:(m?m.innerText:'').slice(0,90), steps:document.querySelectorAll('.steps-dots').length}; }); break; }
  catch(e){ await sleep(1500); }
}
console.log(JSON.stringify({out, errs:errs.slice(0,3)}));
await br.close(); srv.kill();
