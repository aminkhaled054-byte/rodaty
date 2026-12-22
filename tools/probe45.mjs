import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9495'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9495',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9495/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters';}); await sleep(2600);
const pos=await p.evaluate(()=>{
  const kids=[...document.querySelectorAll('.dars-list > *')];
  const hi=kids.findIndex(x=>x.classList.contains('sec-h'));
  const firstSecCard=kids.findIndex(x=>x.getAttribute&&x.getAttribute('data-ls-id')==='kg1-ar-let-29');
  return {total:kids.length, headerAt:hi, firstSectionCardAt:firstSecCard,
    before:hi>0?kids[hi-1].innerText.replace(/\s+/g,' ').slice(0,24):null,
    after:hi>=0&&kids[hi+1]?kids[hi+1].innerText.replace(/\s+/g,' ').slice(0,24):null,
    note:(document.querySelector('.orderNote,.bh-note')||{}).textContent||''};
});
console.log('LIST', JSON.stringify(pos));
// التلميح على خطوة ٢
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3000);
console.log('HINT-STEP1', await p.evaluate(()=>document.querySelectorAll('.say-hint').length));
await p.evaluate(()=>{const b=document.querySelector('.steps-next');if(b&&!b.disabled)b.click();}); await sleep(2000);
console.log('HINT-STEP2', await p.evaluate(()=>({hint:document.querySelectorAll('.say-hint').length, cur:(document.querySelector('.steps')||{}).__cur?document.querySelector('.steps').__cur():'?'})));
await br.close(); srv.kill();
