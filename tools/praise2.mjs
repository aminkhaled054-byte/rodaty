import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9398'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:360,height:640,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('rodaty.srv.guest','1');localStorage.setItem('hamza.student.name','حمزة');}catch(e){}});
await p.goto('http://127.0.0.1:9398/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button.kid-cell')][0]; if(b)b.click();}); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2600);
let txt=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,160));
console.log('S1',txt);
for(let i=0;i<3;i++){
  const hit=await p.evaluate(()=>/قولها معايا/.test(document.body.innerText));
  if(hit) break;
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')); if(b)b.click();});
  await sleep(1500);
}
const t2=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,240));
console.log('STEP',t2);
const c=await p.evaluate(()=>{
  const chs=[...document.querySelectorAll('.sa-ch')].map(e=>({t:e.textContent,vis:e.offsetParent!==null}));
  const ovs=[...document.querySelectorAll('.sa-letter-over')].map(e=>({t:e.textContent,vis:e.offsetParent!==null}));
  return {saCh:chs, over:ovs};
});
console.log('DOM',JSON.stringify(c));
await p.screenshot({path:'/downloads/tour/v707-sayalong-alf.png'});
await br.close(); srv.kill();
