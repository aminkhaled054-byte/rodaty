import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9091, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:791,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3200);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(700);}
await page.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/11';}); await sleep(3400);
await page.evaluate(()=>{try{window.__lessonSteps.__show(3);}catch(e){}}); await sleep(2000);
const d=await page.evaluate(()=>{
  const card=document.querySelector('.step-card.step-pos');
  const kids=[...card.children].map(k=>({cls:k.className, h:Math.round(k.getBoundingClientRect().height), txt:(k.innerText||'').replace(/\s+/g,' ').slice(0,40), disp:getComputedStyle(k).display}));
  const lbl=document.querySelector('.steps-dots');
  const dots=[...document.querySelectorAll('.step-dot')].map(d=>({cls:d.className, ds:d.getAttribute('data-step')}));
  const crumb=document.querySelector('.crumb');
  const star=[...document.querySelectorAll('*')].filter(e=>e.children.length===0&&/نجمة/.test(e.textContent||'')).map(e=>({t:e.textContent.trim(), cls:e.className}));
  const arNum = !!(window.App&&App.arNum);
  return {kids, lblText:lbl&&lbl.textContent.trim().slice(0,30), lblHTML:lbl&&lbl.innerHTML.slice(0,200), dots, arNum,
    crumb:crumb?{t:crumb.textContent.trim(), html:crumb.innerHTML.slice(0,300)}:null, star};
});
console.log(JSON.stringify(d,null,1));
await br.close(); srv.kill();
