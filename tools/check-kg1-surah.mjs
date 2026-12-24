import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9425, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4500);
for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;});}catch(e){} if(!c)break; await sleep(500);}
await page.evaluate(()=>{location.hash='#/dars/kg1-quran/0';}); await sleep(3000);
const n=await page.evaluate(()=>{const w=document.querySelector('.steps'); return w&&w.__count?w.__count():0;});
console.log('KG1 سورة/0 خطوات:',n);
for(let k=0;k<n;k++){
  if(k>0){await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();}); await sleep(800);}
  const d=await page.evaluate(()=>{
    const nd=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0]; if(!nd) return {none:1};
    const body=nd.parentElement; const nb=nd.getBoundingClientRect(), bb=body.getBoundingClientRect();
    const t=nd.querySelector('.blk-verse .blk-txt');
    return {txt:(nd.textContent||'').replace(/\s+/g,' ').trim().slice(0,54), cardH:Math.round(nb.height), bodyH:body.clientHeight,
      gapTop:Math.round(nb.top-bb.top), gapBot:Math.round(bb.bottom-nb.bottom), scrollable: body.scrollHeight>body.clientHeight+2,
      marks:t?((t.textContent||'').split('\u06DD').length-1):0, basmala:!!nd.querySelector('.blk-basmala')};});
  console.log(' خطوة',k+1,JSON.stringify(d));
  if(d.marks||k===1) await page.screenshot({path:`/downloads/kg1s-${k+1}.png`});
}
await page.evaluate(()=>{location.hash='#/sura/112';}); await sleep(2500);
console.log('sura112:',JSON.stringify(await page.evaluate(()=>({
  meta:(document.querySelector('.sh-meta')||{}).textContent,
  basmala:((document.querySelector('.blk-basmala')||{}).textContent||'').trim().slice(0,30),
  first:((document.querySelector('.ay-t')||{}).textContent||'').slice(0,30),
  nums:[...document.querySelectorAll('.ay-n')].map(e=>e.textContent).join(',')}))));
await page.screenshot({path:'/downloads/sura112-unified.png'});
await br.close(); srv.kill();
