import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9393'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,160)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('rodaty.srv.guest','1');localStorage.setItem('rodaty_family',JSON.stringify({breakMinutes:15}));}catch(e){}});
await p.goto('http://127.0.0.1:9393/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(6000);
const r=await p.evaluate(async()=>{
  if(!window.BreakCycle) return {err:'no BreakCycle', keys:Object.keys(window).filter(k=>/break|Break/i.test(k)).slice(0,6)};
  var defMin = null;
  // اقرأ الدالة من الملف المحمّل: نستدعي openNow ونشوف الزرار
  try { BreakCycle.openNow(); } catch(e){ return {err:String(e)}; }
  await new Promise(r2=>setTimeout(r2,600));
  var btn = document.querySelector('.eye-break .eb-go');
  return { txt: btn?btn.textContent:'', shown: btn?getComputedStyle(btn).display:'', box: !!document.querySelector('.eye-break') };
});
console.log('BREAK', JSON.stringify(r));
await p.screenshot({path:'/downloads/tour/v707-eyerest.png'});
await br.close(); srv.kill();
