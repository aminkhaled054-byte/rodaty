import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9232, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2200); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/home');
const kid = await page.evaluate(()=>{ const p=App.addProfile({name:'بَطَل'}); return p.id; });
const rows=[];
for (const r of ['pre-colors/2','pre-quran/0','pre-numbers/3','pre-skills/1','pre-letters/2']){
  await go(B+'/index.html?t='+Date.now()+'#/dars/'+r);
  await sleep(4200);
  const o = await page.evaluate((kid)=>({cur:(App.currentProfileId?App.currentProfileId():'?'), scope:childScope(), stars:App.state.stars||0,
    key:localStorage.getItem('rodaty_stars_'+kid), others:Object.keys(localStorage).filter(k=>k.startsWith('rodaty_stars')).length}), kid);
  rows.push(r+' → '+JSON.stringify(o));
}
console.log('kid='+kid); console.log(rows.join('\n'));
await br.close(); srv.kill();
