import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9290, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4500);
for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(1000); }
await page.evaluate(()=>{ try{ App.go('#/dars/pre-letters/0'); }catch(e){ location.hash='#/dars/pre-letters/0'; } });
await sleep(4000);
const dump = () => page.evaluate(()=>{
  const cards=[...document.querySelectorAll('.step-card')];
  const act=cards.find(c=>c.getBoundingClientRect().height>0&&getComputedStyle(c).display!=='none');
  const d=document.querySelector('.step-dot.is-on');
  return { dot:d?d.getAttribute('data-step'):null,
    act: act?{cls:act.className, key:act.__mountKey||null, text:(act.innerText||'').replace(/\n/g,' | ').slice(0,120),
      controls:[...act.querySelectorAll('button,canvas,input')].map(e=>e.tagName+(e.className?'.'+String(e.className).split(' ')[0]:'')+(e.textContent?'«'+e.textContent.trim().slice(0,10)+'»':'')).slice(0,10)}:null };
});
console.log('S1 ' + JSON.stringify(await dump()));
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b) b.click(); });
await sleep(1800);
console.log('S2 ' + JSON.stringify(await dump()));
await br.close(); srv.kill();
