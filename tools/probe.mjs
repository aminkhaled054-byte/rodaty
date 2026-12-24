import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9399, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(400);}
await page.evaluate(()=>{location.hash='#/dars/pre-quran/0';}); await sleep(2400);
for(let k=0;k<2;k++){await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();}); await sleep(900);}
console.log(JSON.stringify(await page.evaluate(()=>{
  const node=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
  const body=node.parentElement;
  return {ayahNums:document.querySelectorAll('.ayah-num').length,
    verseScroll:document.querySelectorAll('.verse-scroll').length,
    wrapMH:(()=>{const w=document.querySelector('.verse-scroll'); return w?{mh:w.style.maxHeight, h:w.offsetHeight, sh:w.scrollHeight, ch:w.clientHeight}:null;})(),
    html:(node.querySelector('.blk-verse .blk-txt')||{}).innerHTML ? (node.querySelector('.blk-verse .blk-txt').innerHTML.slice(0,120)) : 'NO',
    bodyCls:(body.className||''), bodyH:body.clientHeight, bodyScrollH:body.scrollHeight,
    bodyTop:Math.round(body.getBoundingClientRect().top), bodyBot:Math.round(body.getBoundingClientRect().bottom),
    nodeH:node.clientHeight, nodeTop:Math.round(node.getBoundingClientRect().top),
    hdrVisible:(()=>{const h=node.querySelector('.step-h'); const r=h.getBoundingClientRect(); const br2=body.getBoundingClientRect(); return {top:Math.round(r.top), clippedAbove:r.top<br2.top};})()};
}),null,1));
await br.close(); srv.kill();
