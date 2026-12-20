import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9242, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2400); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/dars/pre-colors/2');
await sleep(1500);
const out = await page.evaluate(()=>{
  // الدرس متعلّم قبل المنح (زي المسار الحقيقي)
  try { App.state.learned['dars_pre-colors:2']=true; App.state.learned['dars_pre-colors:2']=true; } catch(e){}
  try { App.state.learned['dars_' + 'pre-colors:2'] = true; } catch(e){}
  const r1 = App.awardDone('pre-colors:2');
  const r2 = App.awardDone('pre-colors:2');
  return {r1, r2, stars:App.state.stars, key:localStorage.getItem('rodaty_stars_'+childScope()),
          lstar:Object.keys(localStorage).filter(k=>k.startsWith('rodaty_lstar'))};
});
console.log(JSON.stringify(out));
await br.close(); srv.kill();
