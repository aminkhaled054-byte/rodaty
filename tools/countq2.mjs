import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9294, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4200);
for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(900); }
for (const idx of [0,0,0,1,1,4,9]){
  await page.evaluate((r)=>{ try{ App.go(r); }catch(e){ location.hash=r; } }, `#/dars/pre-numbers/${idx}`);
  for (let w=0;w<10;w++){ const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(350); }
  await sleep(800);
  const out=await page.evaluate(()=> new Promise(res=>{
    const card=[...document.querySelectorAll('.step-card')].find(c=>c.__mountKey==='count');
    if(!card) return res({err:'no count'});
    try{ card.__mount(); }catch(e){}
    setTimeout(()=>{
      const row=card.querySelector('.count-row');
      const opts=[...card.querySelectorAll('.ge-host button')].map(b=>(b.textContent||'').trim()).filter(t=>/^[٠-٩0-9]+$/.test(t));
      res({target: row?row.getAttribute('data-n'):null, opts});
    }, 900);
  }));
  console.log('Q idx'+idx+' '+JSON.stringify(out));
}
await br.close(); srv.kill();
