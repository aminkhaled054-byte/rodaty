import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9419, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
for (const [route,label] of [['/dars/kg1-quran/0','KG1 سورة'],['/dars/pre-quran/0','تمهيدي سورة']]) {
  await page.goto(B+'/index.html?t='+Date.now()+'#'+route,{waitUntil:'domcontentloaded'}); await sleep(6000);
  for(let k=0;k<2;k++){
    if(k>0){await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();}); await sleep(1000);}
    const d=await page.evaluate(()=>{
      const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0]; if(!n) return {none:1};
      const body=n.parentElement; const nb=n.getBoundingClientRect(), bb=body.getBoundingClientRect();
      return {cardH:Math.round(nb.height), bodyH:body.clientHeight, gapTop:Math.round(nb.top-bb.top), gapBot:Math.round(bb.bottom-nb.bottom),
        justify:getComputedStyle(body).justifyContent};});
    console.log(label,'خطوة',k+1,JSON.stringify(d));
    await page.screenshot({path:'/downloads/gap-'+label.replace(/\s/g,'-')+'-'+(k+1)+'.png'});
  }
}
await br.close(); srv.kill();
