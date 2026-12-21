import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9310, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:2});
await page.goto(B+'/manager.html?demo=1&t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='مديرة'); if(b)b.click();}); await sleep(250);
await page.evaluate(()=>{const ins=[...document.querySelectorAll('input')].filter(i=>i.offsetParent); const set=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}; if(ins[0])set(ins[0],'HAMZA-2026'); if(ins[1])set(ins[1],'1234');});
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='دخول'&&x.offsetParent); if(b)b.click();}); await sleep(2600);
const out = await page.evaluate(()=>({
  cards:[...document.querySelectorAll('.m-cls-m')].map(e=>({t:e.textContent, codes:[...e.textContent].map(c=>c.codePointAt(0).toString(16))})).slice(0,5),
  detail:(document.querySelector('.m-detail-ttl span')||{}).textContent||null
}));
console.log('CARDS '+JSON.stringify(out).slice(0,700));
const el = await page.$('.m-cls'); if(el) await el.screenshot({path:'/downloads/tour/card-after-v621.png'});
await br.close(); srv.kill();
