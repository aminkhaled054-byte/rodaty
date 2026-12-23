import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9094, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:791,deviceScaleFactor:3});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3200);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(700);}
await page.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/11';}); await sleep(3400);
const d=await page.evaluate(()=>{
  const nav=document.querySelector('.crumbs');
  return {html:nav?nav.innerHTML:null, txt:nav?nav.textContent:null,
    arNumType:typeof (window.App&&App.arNum), arNumSample:(window.App&&App.arNum)?String(App.arNum(4)):null,
    arNumWin:typeof window.arNum, sampleWin:(typeof window.arNum==='function')?window.arNum(4):null};
});
console.log(JSON.stringify(d,null,1));
await br.close(); srv.kill();
