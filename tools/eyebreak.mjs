import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9274, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(2500);
await page.evaluate(()=>{ const d=new Date(); const day=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
  localStorage.setItem('rodaty_break', JSON.stringify({day:day, secs:1200, until:Date.now()+900000, span:900000}));
});
await page.reload({waitUntil:'domcontentloaded'}); await sleep(4000);
const probe = () => page.evaluate(()=>{
  const b=document.querySelector('.eye-break');
  const go=document.querySelector('.eye-break .eb-go');
  const parent=document.querySelector('.eye-break .eb-parent');
  const vis=e=>e?{display:getComputedStyle(e).display, box:e.getBoundingClientRect().width>0}:null;
  return {
    shown: b?getComputedStyle(b).display:null,
    title: b?(b.querySelector('.eb-title')||{}).textContent:null,
    count: b?(b.querySelector('.eb-count')||{}).textContent:null,
    time: b?(b.querySelector('.eb-time')||{}).textContent:null,
    go: vis(go), parent: vis(parent),
    emoji: b?/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(b.innerText||''):null
  };
});
console.log('T0 ' + JSON.stringify(await probe()));
await page.screenshot({path:'/downloads/tour/eyebreak-t0.png'});
await sleep(62000);
console.log('T62 ' + JSON.stringify(await probe()));
await page.screenshot({path:'/downloads/tour/eyebreak-t62.png'});
await br.close(); srv.kill();
