import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9437, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:791});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4200);
for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;});}catch(e){} if(!c)break; await sleep(500);}
await page.evaluate(()=>{location.hash='#/dars/kg1-quran/0';}); await sleep(3500);
const len=await page.evaluate(()=>{const w=document.querySelector('.steps'); return w&&w.__len?w.__len():-1;});
for(let i=0;i<len;i++){
  await page.evaluate(k=>{const w=document.querySelector('.steps'); if(w&&w.__show)w.__show(k);},i); await sleep(600);
  const d=await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0]; if(!n) return {marks:0};
    const t=n.querySelector('.blk-verse .blk-txt'); const body=n.parentElement; const nb=n.getBoundingClientRect(), bb=body.getBoundingClientRect();
    return {marks:t?((t.textContent||'').split('\u06DD').length-1):0, cardH:Math.round(nb.height), bodyH:body.clientHeight,
      gapTop:Math.round(nb.top-bb.top), gapBot:Math.round(bb.bottom-nb.bottom)};});
  if(d.marks>=4){ console.log('خطوة',i+1,JSON.stringify(d)); await page.screenshot({path:'/downloads/ayah-360.png'}); break; }
}
await br.close(); srv.kill();
