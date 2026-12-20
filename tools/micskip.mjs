import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9239, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
await page.evaluateOnNewDocument(()=>{ if(navigator.mediaDevices) navigator.mediaDevices.getUserMedia=()=>Promise.reject(new Error('denied')); });
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2400); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/dars/pre-letters/0');
await page.evaluate(()=>{ const b=document.querySelector('button.btn.sun.wide.steps-next'); if(b&&!b.disabled) b.click(); });
await sleep(3500);
const o = await page.evaluate(()=>{ const el=document.querySelector('.mic-skip'); if(!el) return {found:false};
  const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
  return {found:true, w:Math.round(r.width), h:Math.round(r.height), display:cs.display, vis:cs.visibility, cls:el.className, text:el.textContent.trim().slice(0,30), step:((document.querySelector('.stp-n')||{}).textContent||'').trim()}; });
console.log(JSON.stringify(o));
await br.close(); srv.kill();
