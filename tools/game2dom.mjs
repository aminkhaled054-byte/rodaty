import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9299, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4200);
for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(900); }
await page.evaluate(()=>{ try{ App.go('#/dars/pre-letters/0'); }catch(e){ location.hash='#/dars/pre-letters/0'; } });
for (let w=0;w<10;w++){ const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(350); }
await sleep(1000);
// go to play card directly and mount
const info = await page.evaluate(()=> new Promise(res=>{
  const cards=[...document.querySelectorAll('.step-card')];
  const play=cards.find(c=>c.__mount && /العب/.test((c.querySelector('.step-h')||{}).textContent||''));
  if(!play) return res({err:'no play card'});
  try{ play.__mount(); }catch(e){}
  setTimeout(()=>{
    // answer game 1 if asked
    const q=/فين حرف «(.+?)»/.exec(play.innerText||'');
    if(q){ const b=[...play.querySelectorAll('button')].find(x=>(x.textContent||'').trim()===q[1]); if(b) b.click(); }
    setTimeout(()=>{
      const html=play.innerHTML;
      res({ text:(play.innerText||'').replace(/\n/g,' | ').slice(0,200),
        classes:[...new Set([...play.querySelectorAll('*')].map(e=>String(e.className).split(' ')[0]).filter(Boolean))].slice(0,25),
        htmlHead: html.replace(/></g,'>\n<').split('\n').slice(0,26).map(l=>l.slice(0,110)) });
    }, 2200);
  }, 2200);
}));
console.log('G2 ' + JSON.stringify(info).slice(0,1800));
await page.screenshot({path:'/downloads/tour/game2.png'});
await br.close(); srv.kill();
