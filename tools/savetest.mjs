import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9206, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true});
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(1500);
try{ await page.waitForFunction(()=>window.App&&window.App.state,{timeout:15000}); }catch(e){}
const out=await page.evaluate(async()=>{
  localStorage.clear();
  localStorage.setItem('rodaty_kid', JSON.stringify({who:'hamza', name:''}));
  var v2=JSON.parse(localStorage.getItem('rodaty_v2')||'null');
  var p0=(v2&&v2.profiles&&v2.profiles[0])||null;
  var before = p0 ? p0.stars : 'no-profile';
  var sc = window.childScope? childScope() : '?';
  try{ App.state.stars = 9; App.save(); }catch(e){}
  var v2b=JSON.parse(localStorage.getItem('rodaty_v2')||'null');
  var p1=(v2b&&v2b.profiles&&v2b.profiles[0])||null;
  return {scope: sc, profId: p0?p0.id:'-', before, after: p1?p1.stars:'no-profile',
          scopedKey: localStorage.getItem('rodaty_stars_'+sc), lt: typeof window.LT_STROKES,
          ltKeys: window.LT_STROKES? Object.keys(window.LT_STROKES).length : 0};
});
console.log(JSON.stringify(out,null,1));
await br.close(); srv.kill();
