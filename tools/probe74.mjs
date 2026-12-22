import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9671'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9671/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
// سيناريو أوفلاين: صف KG1 محفوظ، وبروفايل جديد من غير grade
const r=await p.evaluate(()=>{
  localStorage.setItem('rodaty.lastGrade','kg1');
  const before=(()=>{try{return JSON.parse(localStorage.getItem('rodaty')||'{}')}catch(e){return {}}})();
  return {hasStore:!!before};
});
await p.reload({waitUntil:'domcontentloaded'}); await sleep(2500);
const out=await p.evaluate(()=>{
  const p0=(window.App&&App.state)||{};
  return {curLevel:p0.curLevel,grade:p0.grade,cached:localStorage.getItem('rodaty.lastGrade')};
});
console.log('OFFLINE',JSON.stringify(out));
await br.close(); srv.kill();
