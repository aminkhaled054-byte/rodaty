import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9021, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage();
await page.setViewport({width:360,height:695,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="3"]'); if(d)d.click();});
await sleep(2000);
for (const h of [695,665,640,560]) {
  await page.setViewport({width:360,height:h,deviceScaleFactor:1}); await sleep(700);
  const r=await page.evaluate(()=>{
    const n=document.querySelectorAll('[data-said]').length;
    const s=[...document.querySelectorAll('.mic-said')].filter(x=>x.offsetParent!==null); const all=document.querySelectorAll('.mic-said').length;
    const b=s[0]?s[0].getBoundingClientRect():null;
    const mic=[...document.querySelectorAll('.mic-round')].filter(x=>x.offsetParent!==null)[0]; const mr=mic?mic.getBoundingClientRect():null;
    const nx=document.querySelector('.steps-foot .steps-next'); const nr=nx?nx.getBoundingClientRect():null;
    const host=document.querySelector('.mic-wrap')||document.querySelector('.step-card');
    return {dataSaid:n, micSaidAll:all, micSaid:s.length, rect:b?{t:Math.round(b.top),b:Math.round(b.bottom),h:Math.round(b.height),w:Math.round(b.width)}:null,
      disp:s[0]?getComputedStyle(s[0]).display:null, txt:s[0]?s[0].textContent.trim():null,
      mic:mr?{t:Math.round(mr.top),b:Math.round(mr.bottom)}:null, next:nr?{t:Math.round(nr.top),b:Math.round(nr.bottom)}:null,
      html:(host?host.innerHTML:'').slice(0,300)};
  });
  console.log('H'+h, JSON.stringify(r));
}
await br.close(); srv.kill();
