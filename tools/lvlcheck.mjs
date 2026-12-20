import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9083, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
// بروفايل بصف kg1 ومن غير curLevel — نفس حالة اللي المراجع لقاه
await page.evaluate(()=>{
  const prof={id:'p1',name:'حمزة',avatar:'🦁',color:'coral',stars:7,learned:{dars_a:1},plays:2,games:{},level:2,grade:'kg1',created:'2026-12-01'};
  localStorage.setItem('rodaty_v2', JSON.stringify({profiles:[prof], current:'p1', stars:7}));
});
await page.reload({waitUntil:'domcontentloaded'}); await sleep(2600);
const r=await page.evaluate(()=>{
  const lv=(window.App&&App.state)?App.state.curLevel:null;
  const grade=(window.App&&App.state)?App.state.grade:null;
  const body=document.body.textContent||'';
  const has=(w)=>body.indexOf(w)>=0;
  return {curLevel:lv, grade, showsTahdiri:has('تمهيدي'), showsKg1:has('كيجي'), profs:(App.profiles?App.profiles().length:null)};
});
console.log(JSON.stringify(r));
await br.close(); srv.kill();
