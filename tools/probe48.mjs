import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9501'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9501',['audioCapture','microphone']); }catch(e){}
const errs=[];
p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
await p.goto('http://127.0.0.1:9501/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
for (const h of ['#/home','#/dars/kg1-ar-letters','#/dars/kg1-ar-letters/0','#/test/kg1-ar-let-01','#/dars/kg1-ar-letters/29']){
  await p.evaluate(x=>{location.hash=x;},h); await sleep(2200);
  console.log('ROUTE',h,'| body:',(await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,60))));
}
console.log('ERRORS', JSON.stringify(errs));
await br.close(); srv.kill();
