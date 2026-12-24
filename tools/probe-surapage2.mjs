import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9421, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4500);
for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;});}catch(e){} if(!c)break; await sleep(500);}
await page.evaluate(()=>{location.hash='#/sura/112';}); await sleep(2500);
console.log(JSON.stringify(await page.evaluate(()=>({meta:(document.querySelector('.sh-meta')||{}).textContent,
  nums:[...document.querySelectorAll('.ay-n')].map(e=>e.textContent).join(','),
  first:((document.querySelector('.ay-t')||{}).textContent||'').slice(0,30)}))));
await page.screenshot({path:'/downloads/surapage-112-now.png'});
await page.evaluate(()=>{location.hash='#/dars/kg1-quran/0';}); await sleep(3000);
await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();}); await sleep(1200);
console.log(JSON.stringify(await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
  return {txt:(n?n.textContent:'').replace(/\s+/g,' ').trim().slice(0,70)};})));
await page.screenshot({path:'/downloads/kg1-step2-now.png'});
await br.close(); srv.kill();
