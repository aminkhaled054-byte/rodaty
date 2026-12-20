import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9005, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="2"]'); if(d)d.click();});
await sleep(2200);
const out=await page.evaluate(()=>{
  const card=[...document.querySelectorAll('.step-card')].filter(c=>c.offsetParent)[0];
  const rows=[];
  card.querySelectorAll('*').forEach(e=>{
    const r=e.getBoundingClientRect();
    if(!r.width||!r.height) return;
    const cs=getComputedStyle(e);
    const txt=(e.textContent||'').trim().slice(0,12);
    rows.push({tag:e.tagName.toLowerCase(),cls:(e.className||'').toString().slice(0,42),w:Math.round(r.width),h:Math.round(r.height),y:Math.round(r.y),bg:cs.backgroundColor,br:cs.borderRadius,txt,id:e.id||''});
  });
  return rows.filter(r=>r.y>440 && r.y<600);
});
console.log(JSON.stringify(out.slice(0,40),null,1));
await br.close(); srv.kill();
