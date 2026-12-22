import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9439'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9439',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const st=async(tag)=>console.log(tag, JSON.stringify(await p.evaluate(()=>{
  const b=document.querySelector('.steps-next'), lock=document.querySelector('.steps-lock'), cv=document.querySelector('.gt-canvas');
  return {h:location.hash, btn:b?{t:b.textContent.trim(),dis:b.disabled}:null, lock:lock?lock.textContent.trim():null,
    pad:cv?{p:cv.getAttribute('data-progress'),s:cv.getAttribute('data-stroke')}:null};
})));
await p.goto('http://127.0.0.1:9439/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1600);
// نزرع المفتاح الحقيقي اللي بعته الوكيل
await p.evaluate(()=>{try{localStorage.setItem('rodaty_steps_preset-hamza__kg1-ar-let-01','3');}catch(e){}});
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2600);
if(!(await p.evaluate(()=>!!document.querySelector('.steps')))){
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
  await p.evaluate(()=>{try{localStorage.setItem('rodaty_steps_preset-hamza__kg1-ar-let-01','3');}catch(e){}});
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2800);
}
await st('RETURNING-t0');
await p.evaluate(()=>{const d=[...document.querySelectorAll('.step-dot')];if(d[2])d[2].click();}); await sleep(1500);
await st('RETURNING-write');
await p.screenshot({path:'/tmp/ret-write.png'});
// الرجوع: من الجسر → درس → «←»
await p.evaluate(()=>{location.hash='#/bridge/kg1-ar-let-01';}); await sleep(2000);
console.log('AT-BRIDGE', await p.evaluate(()=>location.hash));
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2600);
await p.evaluate(()=>{const a=[...document.querySelectorAll('.icon-btn,button')].find(x=>(x.textContent||'').trim()==='←');if(a)a.click();}); await sleep(1600);
console.log('BACK-FROM-LESSON', await p.evaluate(()=>location.hash));
await br.close(); srv.kill();
