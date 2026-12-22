import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9406'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9406',['audioCapture','microphone']); }catch(e){}
await p.goto('http://127.0.0.1:9406/index.html#/dars/kg1-ar-letters/0',{waitUntil:'domcontentloaded'}); await sleep(3000);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();});
await sleep(1500);
await p.goto('http://127.0.0.1:9406/index.html#/dars/kg1-ar-letters/0',{waitUntil:'domcontentloaded'}); await sleep(3000);
await p.evaluate(()=>{const b=document.querySelector('.steps-next');if(b)b.click();});
await sleep(5600);
const g=await p.evaluate(()=>{
  const h=document.querySelector('.mg-hand'), hint=document.querySelector('.mic-hint');
  const rh=h?h.getBoundingClientRect():null, r2=hint?hint.getBoundingClientRect():null;
  return {handShown: h?getComputedStyle(h).display:'none', hand:rh?{t:Math.round(rh.top),b:Math.round(rh.bottom),l:Math.round(rh.left),r:Math.round(rh.right)}:null,
          hint:r2?{t:Math.round(r2.top),b:Math.round(r2.bottom)}:null,
          overlap: !!(rh&&r2&&rh.bottom>r2.top&&rh.top<r2.bottom&&rh.right>r2.left&&rh.left<r2.right)};
});
console.log('MIC',JSON.stringify(g));
await p.screenshot({path:'/downloads/tour/v708-alf-mic.png'});
await br.close(); srv.kill();
