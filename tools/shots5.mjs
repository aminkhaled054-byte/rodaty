import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9404'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9404',['audioCapture','microphone']); }catch(e){}
await p.goto('http://127.0.0.1:9404/index.html#/dars/kg1-ar-letters/0',{waitUntil:'domcontentloaded'}); await sleep(3200);
const r=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b){b.click();return 'clicked'}return 'none'});
await sleep(2000);
console.log('CLICK',r,'LS',await p.evaluate(()=>JSON.stringify({p:localStorage.getItem('rodaty_player'),k:localStorage.getItem('rodaty_kid')})));
await p.goto('http://127.0.0.1:9404/index.html#/dars/kg1-ar-letters/0',{waitUntil:'domcontentloaded'}); await sleep(3000);
const txt=async()=>await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,130));
console.log('S1',await txt());
await p.screenshot({path:'/downloads/tour/v708-alf-1.png'});
await p.evaluate(()=>{const b=document.querySelector('.steps-next');if(b)b.click();});
await sleep(2400);
console.log('S2',await txt());
await p.screenshot({path:'/downloads/tour/v708-alf-2.png'});
// خطوة المايك: «قلتها» بتعدّي بدون مايك
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/قلتها/.test(x.innerText||''));if(b)b.click();});
await sleep(1200);
await p.evaluate(()=>{const b=document.querySelector('.steps-next');if(b)b.click();});
await sleep(2600);
console.log('S3',await txt());
await p.screenshot({path:'/downloads/tour/v708-alf-3.png'});
await br.close(); srv.kill();
