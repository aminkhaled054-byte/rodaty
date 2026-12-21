import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9271, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
async function login(page){
  await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='مديرة'); if(b)b.click();}); await sleep(250);
  await page.evaluate(()=>{const ins=[...document.querySelectorAll('input')].filter(i=>i.offsetParent); const set=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}; if(ins[0])set(ins[0],'HAMZA-2026'); if(ins[1])set(ins[1],'1234');});
  await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').trim()==='دخول'&&x.offsetParent); if(b)b.click();}); await sleep(2300);
}
const readKids = () => page => page.evaluate(()=>{
  const rows=[...document.querySelectorAll('#m-kids-card tbody tr')];
  return { rows: rows.length, data: rows.map(tr=>[...tr.children].slice(0,4).map(td=>(td.textContent||'').trim())) };
});
// A) login screen warning
let page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/manager.html?demo=1&t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
console.log('WARN_NORMAL ' + await page.evaluate(()=>document.querySelectorAll('.m-auth-warn').length));
await page.goto(B+'/manager.html?demo=1&internal=1&t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
console.log('WARN_INTERNAL ' + await page.evaluate(()=>document.querySelectorAll('.m-auth-warn').length));
await page.close();
// B) kids table for room A
page=await br.newPage(); await page.setViewport({width:1280,height:800,deviceScaleFactor:1});
await page.goto(B+'/manager.html?demo=1&t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(1800);
await login(page);
const info = await readKids()(page);
console.log('KIDS ' + JSON.stringify(info));
await page.screenshot({path:'/downloads/tour/kids-codes-1280.png'});
await br.close(); srv.kill();
