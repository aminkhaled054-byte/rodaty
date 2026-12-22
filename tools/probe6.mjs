import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9419'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9419',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const st=async(tag)=>console.log(tag, JSON.stringify(await p.evaluate(()=>{
  const b=document.querySelector('.steps-next'), lock=document.querySelector('.steps-lock'), lbl=document.querySelector('.stp-n');
  const cv=document.querySelector('.gt-canvas');
  const vis=[...document.querySelectorAll('.step-card')].filter(x=>x.offsetParent!==null).map(x=>(x.querySelector('.step-h')||{}).textContent||'');
  return {h:location.hash, btn:b?{t:b.textContent.trim(),dis:b.disabled}:null,
    lock:lock?lock.textContent.trim():null, n:lbl?lbl.textContent.trim():null,
    pad:cv?{p:cv.getAttribute('data-progress'),s:cv.getAttribute('data-stroke')}:null, vis,
    saved:localStorage.getItem('rodaty_steps_kg1-ar-letters/0')};
})));
await p.goto('http://127.0.0.1:9419/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();});
await sleep(1700);
// نزرع تقدّم محفوظ = ٣ (زي طفل خلّص الدرس قبل كده)
await p.evaluate(()=>{localStorage.setItem('rodaty_steps_kg1-ar-letters/0','3');});
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3000);
await st('SAVED3-t0');
await p.evaluate(()=>{const dots=[...document.querySelectorAll('.step-dot')];if(dots[2])dots[2].click();}); await sleep(1600);
await st('SAVED3-write-step');
await p.screenshot({path:'/tmp/saved3-write.png'});
await br.close(); srv.kill();
