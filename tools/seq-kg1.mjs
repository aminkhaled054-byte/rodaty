import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9429, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4500);
for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;});}catch(e){} if(!c)break; await sleep(500);}
await page.evaluate(()=>{location.hash='#/dars/kg1-quran/0';}); await sleep(4000);
const len=await page.evaluate(()=>{const w=document.querySelector('.steps'); return w&&w.__len?w.__len():-1;});
console.log('__len =',len);
for(let i=0;i<len;i++){
  await page.evaluate(k=>{const w=document.querySelector('.steps'); if(w&&w.__show)w.__show(k);},i); await sleep(600);
  const t=await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
    return n?((n.querySelector('.step-h')||{}).textContent||'').trim()+' | '+(n.textContent||'').replace(/\s+/g,' ').trim().slice(0,60):'—';});
  console.log(i, t);
  if(i===0){
    const kids=await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
      return [...n.children].map(c=>c.tagName.toLowerCase()+'.'+(c.className||'')+' h'+Math.round(c.getBoundingClientRect().height)+' txt'+((c.textContent||'').trim().slice(0,24)));});
    console.log('   children:',JSON.stringify(kids,null,1));
    const v=await page.evaluate(()=>{const b=document.querySelector('.step-node .blk-verse'); if(!b) return 'NO_VERSE_BLOCK';
      return {h:Math.round(b.getBoundingClientRect().height), disp:getComputedStyle(b).display, txt:(b.textContent||'').slice(0,40)};});
    console.log('   verse:',JSON.stringify(v));
  }
}
await br.close(); srv.kill();
