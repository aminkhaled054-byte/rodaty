import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9292, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4200);
for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(900); }
await page.evaluate(()=>{ try{ App.go('#/dars/pre-numbers/0'); }catch(e){ location.hash='#/dars/pre-numbers/0'; } });
await sleep(3500);
console.log('GAME ' + JSON.stringify(await page.evaluate(()=> new Promise(res=>{
  const card=[...document.querySelectorAll('.step-card')].find(c=>c.__mountKey==='count');
  if(!card) return res({err:'none'});
  try{ card.__mount(); }catch(e){}
  setTimeout(()=>{
    const h=card.querySelector('.ge-host');
    const attrs=[...h.querySelectorAll('*')].filter(e=>[...e.attributes].some(a=>/data-|aria-/.test(a.name))).slice(0,8).map(e=>e.tagName+':'+[...e.attributes].map(a=>a.name+'='+String(a.value).slice(0,18)).join(','));
    res({text:(h.innerText||'').replace(/\n/g,' | ').slice(0,120), items:h.querySelectorAll('[class*="item"],[class*="count"],[class*="dot"],[class*="obj"]').length, attrs});
  }, 900);
}))));
await br.close(); srv.kill();
