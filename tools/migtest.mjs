import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9217, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(1200);
await page.evaluate(()=>{
  localStorage.clear();
  // حالة قبل الترحيل: بروفايلان بسجلات، ومفتاح واحد موجود بأقل من السجل
  const v2={profiles:[{id:'pmxTASNEEM',name:'تسنيم',stars:7},{id:'pmxMALEK',name:'مالك',stars:7}],currentId:'pmxTASNEEM'};
  localStorage.setItem('rodaty_v2',JSON.stringify(v2));
  localStorage.setItem('rodaty_stars_pmxMALEK','6');
  localStorage.setItem('rodaty_stars_local','6');
});
await page.goto(B+'/index.html?t='+Date.now()+'#/home',{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(2200);
const out = await page.evaluate(()=>{
  const read=()=>({tasneem:localStorage.getItem('rodaty_stars_pmxTASNEEM'), malek:localStorage.getItem('rodaty_stars_pmxMALEK'),
    header:(document.getElementById('star-count')||{}).textContent, state:App.state.stars, scope:childScope(),
    flag:localStorage.getItem('rodaty_scope_migrated_v1')});
  const before=read();
  const r=App.switchChild('pmxMALEK');
  const afterSwitch={header:(document.getElementById('star-count')||{}).textContent, state:App.state.stars, stars:r.stars};
  const back=App.switchChild('pmxTASNEEM');
  return {before, afterSwitch, back:{header:(document.getElementById('star-count')||{}).textContent, state:App.state.stars}};
});
console.log(JSON.stringify(out,null,1));
await br.close(); srv.kill();
