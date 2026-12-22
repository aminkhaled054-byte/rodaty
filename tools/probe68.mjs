import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9611'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9611/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1500);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
let shot=false;
for(let k=0;k<8;k++){
  const q=await p.evaluate(()=>({glyph:(document.querySelector('.ts-glyph')||{}).textContent||'', prompt:(document.querySelector('.ts-p')||{}).textContent||'', opts:[...document.querySelectorAll('.ts-opt')].map(o=>o.textContent.trim())}));
  console.log('Q'+k,JSON.stringify(q));
  if(/اسم الحرف/.test(q.prompt)&&!shot){ await p.screenshot({path:'/tmp/nameq.png'}); shot=true; }
  // اختار الإجابة الصح من البنك
  const ans=await p.evaluate((pr)=>{const b=(window.Tests&&Tests.byLesson)?Tests.byLesson('kg1-ar-let-01'):[];const q=b.find(x=>String(x.prompt||'').trim()===pr||String(x.prompt||'').replace(/[:：]?\s*«[^»]*»\s*/g,'').trim()===pr);return q?q.answer:null;},q.prompt);
  await p.evaluate((a)=>{const os=[...document.querySelectorAll('.ts-opt')];const t=os.find(o=>String(o.textContent).includes(String(a)));if(t)t.click();},ans);
  await sleep(1500);
  if(!await p.evaluate(()=>!document.querySelector('.ts-cel'))) break;
}
await br.close(); srv.kill();
