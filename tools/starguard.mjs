import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9209, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(1200);
await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); });
await page.goto(B+'/index.html?t='+Date.now()+'#/dars/pre-letters/0',{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(2500);
const out = await page.evaluate(async ()=>{
  var before = App.state.stars||0;
  for (let i=0;i<7;i++) { try{ App.addStars(1); }catch(e){} }
  var mid = App.state.stars;
  // درس تاني — نجمة تانية مسموحة
  window.__lsKeys = ['another-lesson'];
  App.addStars(1);
  var after2 = App.state.stars;
  // إعادة نفس الدرس
  window.__lsKeys = [ (JSON.parse(localStorage.getItem('rodaty_v2')||'{}'), Object.keys(localStorage).find(k=>k.startsWith('rodaty_lstar_'))||'').split('__').pop() ];
  App.addStars(1);
  var after3 = App.state.stars;
  return {scope: childScope(), before, after7steps: mid, afterOtherLesson: after2, afterReplay: after3,
          keys: Object.keys(localStorage).filter(k=>k.startsWith('rodaty_lstar_'))};
});
console.log(JSON.stringify(out,null,1));
await br.close(); srv.kill();
