import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9210, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(1200);
const out = await page.evaluate(()=>{
  localStorage.clear();
  App.state.stars = 6; App.state.learned = {x:1}; App.save();
  var a = App.addProfile({name:'تسنيم'});
  var s1 = App.state.stars, l1 = Object.keys(App.state.learned||{}).length;
  App.state.stars = 3; App.save();
  var b = App.addProfile({name:'مالك'});
  var s2 = App.state.stars, l2 = Object.keys(App.state.learned||{}).length;
  return {tasneem:{id:a.id, stars:s1, learned:l1}, malek:{id:b.id, stars:s2, learned:l2},
          keys: Object.keys(localStorage).filter(k=>k.startsWith('rodaty_stars'))};
});
console.log(JSON.stringify(out,null,1));
await br.close(); srv.kill();
