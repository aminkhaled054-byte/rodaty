import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9119, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(400);}
await page.evaluate(()=>{try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
await sleep(3200);
await page.evaluate(()=>{const w=document.querySelector('.steps'); try{w.__show(4)}catch(e){}});
await sleep(400);
for(const h of [120,150]){
  await page.evaluate(h=>{
    let st=document.getElementById('__fit'); if(!st){st=document.createElement('style');st.id='__fit';document.head.appendChild(st);}
    st.textContent='.dars-num .tp-box{position:relative!important;width:100%!important;height:'+h+'px!important;min-height:'+h+'px!important;overflow:hidden!important}'
     +'.dars-num .tp-canvas{position:absolute!important;top:0!important;left:0!important;width:100%!important;height:100%!important}'
     +'.dars-num .tp-beads{position:absolute!important;top:0!important;left:0!important;width:100%!important;height:100%!important}'
     +'.dars-num .tp-ghost{position:absolute!important;inset:0!important;display:flex!important;align-items:center!important;justify-content:center!important;line-height:1!important}'
     +'.dars-num .step-card:has(.tp-ghost) .tp-note{display:none!important}'
     +'.dars-num .step-card:has(.tp-ghost) .step-h{display:none!important}'
     +'.dars-num .step-card:has(.tp-ghost) .tp-head{font-size:14px!important;margin:0 0 4px!important}';
  },h);
  await sleep(700);
  const m=await page.evaluate(()=>{
    const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),y:Math.round(r.y)}};
    const g=document.querySelector('.tp-ghost'), cv=document.querySelector('.tp-canvas');
    const card=[...document.querySelectorAll('.step-card')].find(c=>c.offsetParent&&c.querySelector('.tp-ghost'));
    const nx=document.querySelector('.steps-foot .steps-next, .steps-next');
    return {ghost:R(g),cv:R(cv),card:R(card),next:R(nx),scrollH:document.documentElement.scrollHeight};
  });
  console.log('h='+h, JSON.stringify(m));
  await page.screenshot({path:'/tmp/tpfit-'+h+'.png'});
}
await br.close(); srv.kill();
