import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9272, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/manager.html?demo=1&t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(1800);
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='مديرة'); if(b)b.click();}); await sleep(250);
await page.evaluate(()=>{const ins=[...document.querySelectorAll('input')].filter(i=>i.offsetParent); const set=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}; if(ins[0])set(ins[0],'HAMZA-2026'); if(ins[1])set(ins[1],'1234');});
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='دخول'&&x.offsetParent); if(b)b.click();}); await sleep(2300);
const codes = await page.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('rodaty.mgr.v1')||'{}'); return (d.children||[]).map(k=>({n:k.name,c:k.code||null})); });
console.log('CODES ' + JSON.stringify(codes));
const target = codes.find(k=>k.c);
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(6000);
console.log('HAS_KIDHW ' + await page.evaluate(()=>!!window.KidHW));
const hasPanel = await page.evaluate(()=>!!document.querySelector('#kid-entry input'));
console.log('PANEL ' + hasPanel);
if (hasPanel && target) {
  await page.evaluate((code)=>{ const inp=document.querySelector('#kid-entry input'); inp.value=code; inp.dispatchEvent(new Event('input',{bubbles:true}));
    const b=[...document.querySelectorAll('#kid-entry button')].find(x=>(x.textContent||'').trim()==='دخول'); b.click(); }, target.c);
  await sleep(2600);
  console.log('AFTER ' + JSON.stringify(await page.evaluate(()=>({
    panel: !!document.getElementById('kid-entry'),
    body: (document.body.innerText||'').slice(0,120).replace(/\n/g,' | '),
    stored: (function(){try{return Object.keys(localStorage).filter(k=>/kid|child|srv/i.test(k)).map(k=>k+'='+localStorage.getItem(k).slice(0,60));}catch(e){return [];}})()
  }))));
  await page.screenshot({path:'/downloads/tour/kid-login.png'});
}
await br.close(); srv.kill();
