import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9427, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
const errs=[]; page.on('pageerror',e=>errs.push(String(e.message).slice(0,120)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4500);
for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;});}catch(e){} if(!c)break; await sleep(500);}
await page.evaluate(()=>{location.hash='#/dars/kg1-quran/0';}); await sleep(3500);
const d=await page.evaluate(()=>{
  const C=(typeof CURRICULUM!=='undefined')?CURRICULUM:window.CURRICULUM;
  let bk=null; C.forEach(l=>(l.subjects||[]).forEach(s=>(s.books||[]).forEach(b=>{if(b.id==='kg1-quran')bk=b;})));
  const les=(bk&&bk.lessons)||[]; const b0=les[0]||{};
  return {blocks:(b0.blocks||[]).map(x=>x.t), hasVerse:(b0.blocks||[]).some(x=>x.t==='verse'),
    stepH:[...document.querySelectorAll('.step-h')].map(e=>e.textContent.trim().slice(0,20)), nodes:document.querySelectorAll('.step-node').length};});
console.log(JSON.stringify(d,null,1));
console.log('errors:',errs.slice(0,4));
await br.close(); srv.kill();
