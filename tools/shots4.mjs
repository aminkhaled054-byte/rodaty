import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9403'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const ctx=br.defaultBrowserContext();
try{ await ctx.overridePermissions('http://127.0.0.1:9403',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await p.goto('http://127.0.0.1:9403/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
const t0=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,90));
console.log('HOME',t0);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();});
await sleep(1800);
console.log('LS',await p.evaluate(()=>JSON.stringify({p:localStorage.getItem('rodaty_player'),k:localStorage.getItem('rodaty_kid')})));
await p.goto('http://127.0.0.1:9403/index.html#/dars/kg1-ar-letters/0',{waitUntil:'domcontentloaded'}); await sleep(3000);
const txt=async()=>await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,140));
console.log('S1',await txt());
await p.screenshot({path:'/downloads/tour/v708-alf-1.png'});
for(let i=2;i<=3;i++){
  await p.evaluate(()=>{const b=document.querySelector('.steps-next')||[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||''));if(b)b.click();});
  await sleep(2200);
  console.log('S'+i,await txt());
  await p.screenshot({path:'/downloads/tour/v708-alf-'+i+'.png'});
}
await br.close(); srv.kill();
