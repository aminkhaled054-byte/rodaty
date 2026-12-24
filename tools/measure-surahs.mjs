import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9405, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(400);}
const names=['الفاتحة','الإخلاص','الفلق','الناس'];
for(let i=0;i<4;i++){
  await page.evaluate(r=>{location.hash='#/dars/pre-quran/'+r;},i); await sleep(2400);
  for(let k=0;k<2;k++){await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();}); await sleep(900);}
  const r=await page.evaluate(()=>{
    const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
    const body=n.parentElement;
    const txt=n.querySelector('.blk-verse .blk-txt');
    const marks=(txt?txt.textContent:'').split('\u06DD').length-1;
    body.scrollTop=body.scrollHeight;
    const last=(txt?txt.getBoundingClientRect().bottom:0);
    const bodyR=body.getBoundingClientRect();
    return {cardH:Math.round(n.getBoundingClientRect().height), bodyH:body.clientHeight,
      bodyScrollH:body.scrollHeight, scrollable:body.scrollHeight>body.clientHeight+2,
      marks, lastAyahBottom:Math.round(last), bodyBottom:Math.round(bodyR.bottom),
      lastVisible: last<=bodyR.bottom+1};});
  console.log(names[i],JSON.stringify(r));
}
await br.close(); srv.kill();
