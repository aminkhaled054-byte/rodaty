import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9303, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(3800);
for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(800); }
await page.evaluate(()=>{ try{ App.go('#/dars/pre-skills/0'); }catch(e){ location.hash='#/dars/pre-skills/0'; } });
for (let w=0;w<10;w++){ const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(300); }
await sleep(700);
await page.evaluate(()=>{ const cards=[...document.querySelectorAll('.step-card')]; const play=cards.find(c=>c.__mount && /العب/.test((c.querySelector('.step-h')||{}).textContent||'')); if(play) play.__mount(); });
await sleep(1500);
for (let i=0;i<14;i++){
  const txt = await page.evaluate(()=>{ const cards=[...document.querySelectorAll('.step-card')]; const play=cards.find(c=>c.__mount && /العب/.test((c.querySelector('.step-h')||{}).textContent||'')); return play?(play.innerText||'').replace(/\n/g,' | ').slice(0,70):null; });
  if (txt && /لاقي الزوج/.test(txt)) {
    const dump = await page.evaluate(()=>{ const cards=[...document.querySelectorAll('.step-card')]; const play=cards.find(c=>c.__mount && /العب/.test((c.querySelector('.step-h')||{}).textContent||''));
      return [...play.querySelectorAll('button')].map(b=>({cls:b.className, txt:(b.textContent||'').trim().slice(0,8), id:b.dataset.id||null})).slice(0,10); });
    console.log('PAIRS ' + JSON.stringify(dump)); break;
  }
  await page.evaluate(()=>{ const cards=[...document.querySelectorAll('.step-card')]; const play=cards.find(c=>c.__mount && /العب/.test((c.querySelector('.step-h')||{}).textContent||''));
    const g=[...play.querySelectorAll('.ge-host button')].filter(b=>!/اسمع|استمع|تاني|🔊/.test(b.textContent||''));
    if(g.length) g[0].click(); });
  await sleep(900);
}
await br.close(); srv.kill();
