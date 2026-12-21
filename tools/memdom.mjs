import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9301, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4000);
for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(800); }
await page.evaluate(()=>{ try{ App.go('#/dars/pre-skills/0'); }catch(e){ location.hash='#/dars/pre-skills/0'; } });
for (let w=0;w<10;w++){ const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(350); }
await sleep(800);
const out = await page.evaluate(()=> new Promise(res=>{
  const cards=[...document.querySelectorAll('.step-card')];
  const play=cards.find(c=>c.__mount && /العب/.test((c.querySelector('.step-h')||{}).textContent||''));
  if(!play) return res({err:'no play'});
  try{ play.__mount(); }catch(e){}
  setTimeout(()=>{
    /* نشغّل أول لعبة بالترتيب لحد ما نوصل الذاكرة: نضغط أول زرارين */
    const btns=[...play.querySelectorAll('.ge-host button')];
    if(btns.length>=2){ btns[0].click(); setTimeout(()=>{ btns[1].click(); }, 500); }
    setTimeout(()=>{
      const bs=[...play.querySelectorAll('.ge-host button')];
      res({ n:bs.length, cards:bs.map(b=>({txt:(b.textContent||'').replace(/\s+/g,' ').trim().slice(0,18), html:b.innerHTML.slice(0,80)})) });
    }, 1400);
  }, 1800);
}));
console.log('MEM ' + JSON.stringify(out).slice(0,900));
await br.close(); srv.kill();
