import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9413'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9413',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const st=async(tag)=>console.log(tag, JSON.stringify(await p.evaluate(()=>{
  const b=document.querySelector('.steps-next');
  const lock=document.querySelector('.stp-lock');
  const lbl=document.querySelector('.stp-n');
  const cv=document.querySelector('.gt-canvas');
  return {hash:location.hash, btn:b?{t:b.textContent.trim(),dis:b.disabled}:null,
    lock:lock?lock.textContent.trim():null, n:lbl?lbl.textContent.trim():null,
    pad:cv?{p:cv.getAttribute('data-progress'),s:cv.getAttribute('data-stroke')}:null,
    h:(document.querySelector('.step-card:not([style*="none"]) .step-h')||{}).textContent||''};
})));
const enter=async()=>{ await p.goto('http://127.0.0.1:9413/index.html#/dars/kg1-ar-letters/0',{waitUntil:'domcontentloaded'}); await sleep(2600);
  if(!(await p.evaluate(()=>!!document.querySelector('.steps')))){
    await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();});
    await sleep(1600);
    await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2800);
  }
};
await p.goto('http://127.0.0.1:9413/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();});
await sleep(1700);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(1200);
await st('T1s');
await sleep(6000);
await st('T7s');
await p.screenshot({path:'/tmp/p1-7s.png'});
// الرجوع من خطوة ١
const clickBack=async()=>{ await p.evaluate(()=>{const a=[...document.querySelectorAll('.icon-btn,a,button')].find(x=>(x.textContent||'').trim()==='←');if(a)a.click();}); await sleep(1500); };
await clickBack(); await st('BACK-from-step1');
await enter(); await st('re-enter');
// خطوة ٢
await p.evaluate(()=>{const b=document.querySelector('.steps-next');if(b&&!b.disabled)b.click();}); await sleep(1800);
await st('step2');
await clickBack(); await st('BACK-from-step2');
await enter();
await p.evaluate(()=>{const b=document.querySelector('.steps-next');if(b&&!b.disabled)b.click();}); await sleep(1500);
await p.evaluate(()=>{const b=document.querySelector('.steps-next');if(b&&!b.disabled)b.click();}); await sleep(1800);
await st('step3');
await clickBack(); await st('BACK-from-step3');
await br.close(); srv.kill();
