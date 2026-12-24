import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9393, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(400);}
for(let i=0;i<4;i++){
  await page.evaluate(r=>{location.hash='#/dars/pre-quran/'+r;},i); await sleep(2300);
  await page.evaluate(()=>{const w=document.querySelector('.steps'); if(w&&w.__show)w.__show(2);}); await sleep(500);
  const t=await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0]; if(!n)return '—';
    const bs=n.querySelector('.blk-basmala'); const v=n.querySelector('.blk-verse .blk-txt');
    return JSON.stringify({basmala:bs?bs.innerText.trim():null, verse:v?v.innerText.trim():null});});
  console.log('=== surah '+i+' ==='); console.log(t);
}
await br.close(); srv.kill();
