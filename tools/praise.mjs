import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9397'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:360,height:640,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('rodaty.srv.guest','1');localStorage.setItem('hamza.student.name','حمزة');}catch(e){}});
await p.goto('http://127.0.0.1:9397/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف/.test(x.textContent||'')); if(b)b.click();}); await sleep(2000);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2800);
// للتالت خطوة (تتبع)
for(let i=0;i<2;i++){ await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')); if(b)b.click();}); await sleep(1400); }
const before=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,200));
console.log('STEP3', before);
await p.evaluate(()=>{ try{ window.Praise && Praise.show(); }catch(e){} });
await sleep(900);
const counts=await p.evaluate(()=>{
  const all=[...document.querySelectorAll('body *')].filter(e=>e.children.length===0 && e.textContent.trim()==='أ');
  const vis=all.filter(e=>e.offsetParent!==null);
  return {dom_a:all.length, visible_a:vis.length, parents:vis.map(e=>e.className||e.tagName).slice(0,8)};
});
console.log('COUNTS', JSON.stringify(counts));
await p.screenshot({path:'/downloads/tour/v708-praise-alf.png'});
await br.close(); srv.kill();
