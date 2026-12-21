import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9296, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4200);
for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(900); }
for (let idx=0; idx<8; idx++) {
  await page.evaluate((r)=>{ try{ App.go(r); }catch(e){ location.hash=r; } }, `#/dars/pre-letters/${idx}`);
  for (let w=0;w<10;w++){ const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(350); }
  await sleep(900);
  const out = await page.evaluate(()=> new Promise(res=>{
    const cards=[...document.querySelectorAll('.step-card')];
    const play=cards.find(c=>c.__mount && /العب/.test((c.querySelector('.step-h')||{}).textContent||''));
    const info={cards:cards.length, playFound:!!play, texts:cards.map(c=>(c.querySelector('.step-h')||{}).textContent||'').slice(0,8)};
    if(!play) return res(info);
    try{ play.__mount(); }catch(e){ info.err=String(e).slice(0,60); }
    setTimeout(()=>{
      info.buttons=[...play.querySelectorAll('button')].map(b=>(b.textContent||'').trim().slice(0,10)).filter(Boolean).slice(0,8);
      info.canvas=play.querySelectorAll('canvas').length;
      info.svg=play.querySelectorAll('svg').length;
      info.text=(play.innerText||'').replace(/\n/g,' | ').slice(0,120);
      res(info);
    }, 2200);
  }));
  console.log('PL idx'+idx+' '+JSON.stringify(out));
}
await br.close(); srv.kill();
