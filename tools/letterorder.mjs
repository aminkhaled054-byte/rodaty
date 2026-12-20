import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9229, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
await page.evaluateOnNewDocument(()=>{ try{ if(navigator.serviceWorker) navigator.serviceWorker.register=()=>Promise.resolve(); }catch(e){} });
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2400); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/book/pre-letters');
const out = await page.evaluate(()=>{
  const arr=(window.PRE_LESSONS_LETTERS||[]).map(x=>x.id+':'+x.letter+':'+x.title);
  const t=[...document.querySelectorAll('*')].filter(e=>/^حرف\s/.test((e.textContent||'').trim())&&e.children.length===0).map(e=>e.textContent.trim());
  const all=(window.PRE_LESSONS_LETTERS||[]).every(l=>l&&l.letter&&String(l.letter).length===1);
  const orders=(window.PRE_LESSONS_LETTERS||[]).map(l=>l.order);
  return {arr, allLetters:all, orders, titles:[...new Set(t)].slice(0,12)};
});
console.log(JSON.stringify(out));
await br.close(); srv.kill();
