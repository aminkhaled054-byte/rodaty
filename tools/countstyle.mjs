import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9263, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:695,deviceScaleFactor:2});
await page.goto(B+'/manager.html?demo=1&t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(1800);
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='مديرة'); if(b)b.click();}); await sleep(250);
await page.evaluate(()=>{const ins=[...document.querySelectorAll('input')].filter(i=>i.offsetParent); const set=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}; if(ins[0])set(ins[0],'HAMZA-2026'); if(ins[1])set(ins[1],'1234');});
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='دخول'&&x.offsetParent); if(b)b.click();}); await sleep(2200);
await page.evaluate(()=>{const a=[...document.querySelectorAll('#m-nav a')].find(x=>/القاعات/.test(x.textContent||'')); if(a)a.click();}); await sleep(900);
console.log(JSON.stringify(await page.evaluate(()=>{
  const c=document.querySelector('.m-count'); const b=c&&c.querySelector('b');
  const cs=e=>{const s=getComputedStyle(e);return {fs:s.fontSize,color:s.color,fw:s.fontWeight};};
  return {text:c.textContent, html:c.innerHTML, count:cs(c), num:b?cs(b):null, codes:[...(b?b.textContent:'')].map(x=>x.charCodeAt(0))};
})));
const el=await page.$('.m-count'); await el.screenshot({path:'/downloads/tour/badge-v612.png'});
await br.close(); srv.kill();
