import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8961, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage(); await page.setViewport({width:680,height:680,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3500);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(900);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
for(let w=0;w<12;w++){const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(600);}
await sleep(2000);
let found=null;
for(let step=0; step<6; step++){
  const m=await page.evaluate(()=>{
    const c=document.querySelector('.sa-letter-card');
    if(!c) return {none:true};
    const r=c.getBoundingClientRect(); const cs=getComputedStyle(c);
    return {none:false, box:[Math.round(r.width),Math.round(r.height)], bg:cs.backgroundImage.slice(0,80), shadow:cs.boxShadow, radius:cs.borderRadius,
      letter:(c.querySelector('.sa-ch')||{}).textContent||null, dot:(document.querySelector('.step-dot.is-on')||{}).dataset?.step||null};
  });
  if(!m.none && m.box && m.box[0]>50){ found=m; break; }
  const adv=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي|كمّل|يلا/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return (b.textContent||'').trim();} return null;});
  if(!adv) break;
  await sleep(1600);
}
console.log('CARD '+JSON.stringify(found));
await page.screenshot({path:'test-artifacts/letter-card-680x680.png'});
await browser.close(); srv.kill();
