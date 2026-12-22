import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9473'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9473',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,160)));
const state=async(tag)=>console.log(tag, JSON.stringify(await p.evaluate(()=>{
  const lbl=document.querySelector('.stp-n');
  const cards=[...document.querySelectorAll('.step-card')].map(c=>({h:(c.querySelector('.step-h')||{}).textContent||'',vis:c.offsetParent!==null}));
  const b=document.querySelector('.steps-next');
  return {n:lbl?lbl.textContent.trim():null, btn:b?{t:b.textContent.trim(),dis:b.disabled}:null, cards};
})));
await p.goto('http://127.0.0.1:9473/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2800);
if(!(await p.evaluate(()=>!!document.querySelector('.steps')))){
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2800);
}
await state('STEP1');
// روح لآخر خطوة بالضغط على النقطة الأخيرة
for(let k=0;k<3;k++){ await p.evaluate(()=>{const b=document.querySelector('.steps-next');if(b&&!b.disabled)b.click();}); await sleep(1500); }
await p.evaluate(()=>{const w=document.querySelector('.steps');if(w&&w.__complete)w.__complete(2);}); await sleep(600);
await p.evaluate(()=>{const b=document.querySelector('.steps-next');if(b&&!b.disabled)b.click();}); await sleep(1800);
await state('LAST');
await p.screenshot({path:'/tmp/pos-step.png'});
await br.close(); srv.kill();
