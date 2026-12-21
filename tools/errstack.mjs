import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9318'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{
  try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){}
  window.__errs=[];
  window.addEventListener('unhandledrejection',function(e){ try{ window.__errs.push('rej: '+String((e.reason&&e.reason.stack)||e.reason).slice(0,400)); }catch(x){} });
  window.addEventListener('error',function(e){ try{ window.__errs.push(String((e.error&&e.error.stack)||e.message||e).slice(0,600)); }catch(x){} });
  var oe=window.onerror; window.onerror=function(m,s,l,c,err){ try{ window.__errs.push('onerror: '+m+' @'+s+':'+l+' '+(err&&err.stack||'')); }catch(x){} return oe?oe.apply(this,arguments):false; };
});
await p.goto('http://127.0.0.1:9318/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1500);
await p.evaluate(()=>{ location.hash='#/bridge/pre-let-0'; }); await sleep(900);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/العب اللعبة/.test(x.textContent||'')); if(b)b.click(); });
await sleep(1500);
const clicked=await p.evaluate(()=>{ const g=document.querySelector('.br-game'); if(!g) return 'nogame';
  const txt=(g.innerText||'').replace(/\s+/g,' ');
  const m=/فين حرف «(.+?)»/.exec(txt); const want=m?m[1]:null;
  const bs=[...g.querySelectorAll('button')].filter(x=>x.offsetParent);
  const t=want?bs.find(x=>(x.textContent||'').trim()===want):null;
  if(t){t.click(); return 'ok:'+want;} return 'no:'+txt.slice(0,40); });
console.log('CLICK '+clicked);
await sleep(1800);
const e=await p.evaluate(()=>window.__errs.slice(0,3));
console.log('ERRS '+JSON.stringify(e).slice(0,900));
await br.close(); srv.kill();
