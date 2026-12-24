import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9431, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4500);
for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;});}catch(e){} if(!c)break; await sleep(500);}
await page.evaluate(()=>{location.hash='#/dars/kg1-quran/0';}); await sleep(4000);
const len=await page.evaluate(()=>{const w=document.querySelector('.steps'); return w&&w.__len?w.__len():-1;});
console.log('steps:',len);
let shot=0, bad=[];
for(let i=0;i<len;i++){
  await page.evaluate(k=>{const w=document.querySelector('.steps'); if(w&&w.__show)w.__show(k);},i); await sleep(700);
  const d=await page.evaluate(()=>{
    const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0]; if(!n) return {none:1};
    const body=n.parentElement; const nb=n.getBoundingClientRect(), bb=body.getBoundingClientRect();
    const h=(n.querySelector('.step-h')||{}).textContent||'';
    const t=n.querySelector('.blk-verse .blk-txt');
    return {h:h.trim(), marks:t?((t.textContent||'').split('\u06DD').length-1):0,
      cardH:Math.round(nb.height), bodyH:body.clientHeight, gapTop:Math.round(nb.top-bb.top), gapBot:Math.round(bb.bottom-nb.bottom),
      scrollable: body.scrollHeight>body.clientHeight+2};});
  console.log(i+1, JSON.stringify(d));
  if(/undefined/.test(d.h||'')) bad.push(i+1);
  if(d.marks>0 && shot<2){ await page.screenshot({path:`/downloads/kg1-ayah-${++shot}.png`}); }
}
console.log('undefined headers:',bad.length?bad.join(','):'none');
await br.close(); srv.kill();
