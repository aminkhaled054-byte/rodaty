import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9330, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:695,deviceScaleFactor:1});
await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await sleep(4000);
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b) b.click(); });
await sleep(2400);
await page.evaluate(()=>{ try{App.go('#/dars/pre-letters/0');}catch(e){} });
await sleep(2800);
await page.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__show) w.__show(1); });
const t0=Date.now();
let unlocked=null;
for (let i=0;i<40;i++){
  const st = await page.evaluate(()=>{ const nx=[...document.querySelectorAll('.steps-foot .btn')].pop(); return nx? {txt:(nx.textContent||'').trim().slice(0,14), dis:!!nx.disabled, cls:nx.className} : null; });
  if (st && !st.dis) { unlocked=Date.now()-t0; console.log('UNLOCKED after '+unlocked+'ms btn='+st.txt); break; }
  await sleep(300);
}
if (unlocked===null) console.log('NOT_UNLOCKED within 12s');
await page.screenshot({path:'/downloads/tour/mic-unlock.png'});
await br.close(); srv.kill();
