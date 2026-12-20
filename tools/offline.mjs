import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9125, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'});
await sleep(6000);   // نخلي الـservice worker يثبّت الملفات عشان الأوفلاين يشتغل حقيقي
// الحالة اللي المراجع قاسها
await page.evaluate(()=>{
  localStorage.clear();
  localStorage.setItem('rodaty_v2', JSON.stringify({profiles:[], currentId:null, sound:true}));
  localStorage.setItem('rodaty_kid', JSON.stringify({who:'hamza', name:''}));
  localStorage.setItem('hamza.student.name','حمزة KG1');
  localStorage.setItem('rodaty.srv.synced','CH-5542CA|kg1');
  localStorage.setItem('rodaty.srv.cfg', JSON.stringify({kid:'CH-5542CA'}));
});
// أوفلاين حقيقي: اقطع الشبكة
await page.setOfflineMode(true);
await page.reload({waitUntil:'domcontentloaded'});
await sleep(2500);
const r=await page.evaluate(()=>({grade:App.state.grade, curLevel:App.state.curLevel,
  profiles:(JSON.parse(localStorage.getItem('rodaty_v2')||'{}').profiles||[]).length,
  cur:(JSON.parse(localStorage.getItem('rodaty_v2')||'{}').currentId||null),
  head:(document.body.innerText.match(/كيجي\s*[١٢]|تمهيدي/)||['none'])[0]}));
console.log('OFFLINE', JSON.stringify(r));
await br.close(); srv.kill();
