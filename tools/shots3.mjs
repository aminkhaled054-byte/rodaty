import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9402'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:360,height:640,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('rodaty_v2',JSON.stringify({profiles:[{id:'p1',name:'حمزة'}],currentId:'p1',sound:true}));localStorage.setItem('hamza.student.name','حمزة');}catch(e){}});
await p.goto('http://127.0.0.1:9402/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
const stepTxt=async()=>await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,150));
console.log('HOME', await stepTxt());
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3000);
console.log('S1', await stepTxt());
await p.screenshot({path:'/downloads/tour/v708-alf-1.png'});
for(let i=2;i<=3;i++){
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')); if(b)b.click();});
  await sleep(2200);
  console.log('S'+i, await stepTxt());
  await p.screenshot({path:'/downloads/tour/v708-alf-'+i+'.png'});
}
await br.close(); srv.kill();
