import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8994, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
page.on('pageerror',e=>console.log('PAGEERROR',e.message));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2200);
for(let i=0;i<14;i++){
  const r=await page.evaluate(()=>{
    const bs=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent&&!b.classList.contains('is-done'));
    const pics=[...document.querySelectorAll('.ge-pic')].filter(b=>b.offsetParent);
    const opts=[...document.querySelectorAll('.opt')].filter(b=>b.offsetParent);
    let act='none';
    if(document.querySelector('.celeb-card')) act='celeb';
    else if(bs.length){ const hit=bs.find(b=>b.querySelector('svg'))||bs[0]; hit.click(); act='balloon:'+((hit.textContent||'').trim().slice(0,4)||'svg'); }
    else if(opts.length){ const hit=opts.find(o=>(o.textContent||'').trim()==='أ')||opts[0]; hit.click(); act='opt:'+(hit.textContent||'').trim().slice(0,6); }
    else if(pics.length){ pics[0].click(); act='pic'; }
    return {act, seq:(document.querySelector('.play-seq')||{}).textContent||'', head:((document.querySelector('.steps-body')||{}).innerText||'').replace(/\n/g,' | ').slice(0,140), dot:(document.querySelector('.step-dot.is-on')||{dataset:{}}).dataset.step};
  });
  console.log(i, JSON.stringify(r));
  await sleep(1400);
}
await br.close(); srv.kill();
