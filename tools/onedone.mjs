import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9246, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2300); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/dars/pre-colors/8');
await sleep(1500);
const out = await page.evaluate(()=>{
  const r={};
  // ٣ احتفالات زي ٣ ألعاب
  for (let i=0;i<3;i++){ try{ Celebrate.win({title:'x', sound:false}); }catch(e){} try{document.querySelectorAll('.cel-overlay').forEach(o=>o.remove());}catch(e){} }
  r.afterCelebrates = {stars:App.state.stars||0, key:localStorage.getItem('rodaty_stars_'+childScope())};
  const a = App.awardDone('pre-colors:8');
  r.afterAward = {ret:a, stars:App.state.stars||0, key:localStorage.getItem('rodaty_stars_'+childScope())};
  return r;
});
console.log(JSON.stringify(out));
await br.close(); srv.kill();
