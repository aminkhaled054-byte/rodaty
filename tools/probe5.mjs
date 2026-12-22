import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9417'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9417',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const st=async(tag)=>console.log(tag, JSON.stringify(await p.evaluate(()=>{
  const b=document.querySelector('.steps-next'), lock=document.querySelector('.steps-lock'), lbl=document.querySelector('.stp-n');
  const cv=document.querySelector('.gt-canvas');
  const vis=[...document.querySelectorAll('.step-card')].filter(x=>x.offsetParent!==null).map(x=>(x.querySelector('.step-h')||{}).textContent||'');
  return {h:location.hash, btn:b?{t:b.textContent.trim(),dis:b.disabled}:null,
    lock:lock?lock.textContent.trim():null, n:lbl?lbl.textContent.trim():null,
    pad:cv?{p:cv.getAttribute('data-progress'),s:cv.getAttribute('data-stroke')}:null, vis};
})));
const enter=async(id)=>{ await p.evaluate(h=>{location.hash=h;},'#/dars/'+id); await sleep(2600);
  if(!(await p.evaluate(()=>!!document.querySelector('.steps')))){
    await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();});
    await sleep(1700);
    await p.evaluate(h=>{location.hash=h;},'#/dars/'+id); await sleep(2800);
  }
};
const next=async()=>{await p.evaluate(()=>{const b=document.querySelector('.steps-next');if(b&&!b.disabled)b.click();}); await sleep(1700);};
const run=async(id,label)=>{
  await enter(id);
  await st(label+'-t0');
  await sleep(7000); await st(label+'-t8s');
  await next(); await st(label+'-step2');
  await sleep(7000); await st(label+'-step2-t8s');
  await next(); await st(label+'-step3');
  await sleep(8000); await st(label+'-step3-t9s');
  await p.screenshot({path:'/tmp/'+label+'-last.png'});
};
await p.goto('http://127.0.0.1:9417/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();});
await sleep(1700);
await run('kg1-ar-letters/0','KG1');
await run('pre-letters/0','PRE');
await br.close(); srv.kill();
