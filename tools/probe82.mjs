import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9761'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.setBypassServiceWorker(true);
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,160)));
await p.goto('http://127.0.0.1:9761/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1400);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){};window.__quickTest=4;location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
for(let k=0;k<4;k++){
  const q=await p.evaluate(()=>({p:(document.querySelector('.ts-p')||{}).textContent||'',opts:[...document.querySelectorAll('.ts-opt')].map(o=>o.textContent.trim()),slots:[...document.querySelectorAll('.ts-slot')].map(s=>s.textContent.trim())}));
  if(/رتّب/.test(q.p)){ console.log('ORDERQ',JSON.stringify(q)); await p.screenshot({path:'/tmp/orderq.png'}); break; }
  await p.evaluate(()=>{const b=(window.Tests&&Tests.byLesson)?Tests.byLesson('kg1-ar-let-01'):[];const pr=(document.querySelector('.ts-p')||{}).textContent||'';const qq=b.find(x=>String(x.prompt||'').trim()===pr.trim()||String(x.prompt||'').replace(/[:：]?\s*«[^»]*»\s*/g,'').trim()===pr.trim());const os=[...document.querySelectorAll('.ts-opt')];const t=os.find(o=>String(o.textContent).includes(String(qq?qq.answer:'')));if(t)t.click();});
  await sleep(1600);
}
await br.close(); srv.kill();
