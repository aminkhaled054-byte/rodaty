import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9244, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2300); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/home');
const out = await page.evaluate(()=>{
  const A=App.addProfile({name:'بَطَل'});
  const before = JSON.parse(localStorage.getItem('rodaty_v2')||'{}').profiles.length;
  // نحاكي حالة currentId ضايع والاسم بَطَل
  const v2=JSON.parse(localStorage.getItem('rodaty_v2')||'{}'); v2.currentId=null; localStorage.setItem('rodaty_v2',JSON.stringify(v2));
  App.state.name='بَطَل'; App.save();
  const after = JSON.parse(localStorage.getItem('rodaty_v2')||'{}');
  return {before, after:after.profiles.length, currentId:after.currentId, firstId:A.id, same: after.currentId===A.id};
});
console.log(JSON.stringify(out));
await br.close(); srv.kill();
