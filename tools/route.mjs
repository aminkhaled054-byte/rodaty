import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9228, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
const errs=[]; page.on('pageerror',e=>errs.push(String(e).slice(0,120)));
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2400); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/dars/pre-letters/0');
const read=()=>page.evaluate(()=>{ const m=document.querySelector('main'); const x=(m?m.innerText:'').replace(/\s+/g,' ').slice(0,60); return {hash:location.hash, text:x}; });
const a=await read();
await page.evaluate(()=>{ location.hash='#/dars/pre-letters/4'; });
await sleep(2000);
const b=await read();
await page.evaluate(()=>{ location.hash='#/dars/pre-numbers/3'; });
await sleep(2000);
const c=await read();
await page.goBack().catch(()=>{}); await sleep(1500);
const d=await read();
console.log(JSON.stringify({a,b,c,d,errs:errs.slice(0,2)},null,1));
await br.close(); srv.kill();
