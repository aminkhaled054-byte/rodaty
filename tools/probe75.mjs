import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9681'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9681/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1400);
await p.evaluate(()=>{try{App.state.learned['dars_pre-numbers-2']=true;App.state.learned['dars_pre-numbers-1']=true}catch(e){}; location.hash='#/dars/pre-numbers/2';}); await sleep(3000);
const d=await p.evaluate(()=>{
  const cv=document.querySelector('canvas');
  const r=cv?cv.getBoundingClientRect():null;
  return {hash:location.hash, hasCanvas:!!cv, rect:r?{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}:null,
    attrs:cv?{w:cv.width,h:cv.height,style:cv.getAttribute('style')||''}:null,
    parent:cv&&cv.parentElement?{cls:cv.parentElement.className,rect:(()=>{const q=cv.parentElement.getBoundingClientRect();return {x:Math.round(q.x),w:Math.round(q.width),h:Math.round(q.height)}})()}:null,
    body:document.body.innerText.replace(/\n+/g,' | ').slice(0,150)};
});
console.log('CV',JSON.stringify(d));
for(let k=0;k<8;k++){
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].filter(x=>/التالي|كمّل/.test(x.textContent||'')&&!x.disabled);if(b[0])b[0].click();}); await sleep(1300);
  const m=await p.evaluate(()=>{const cv=document.querySelector('canvas');const r=cv?cv.getBoundingClientRect():null;const h=document.querySelector('.step-h');return {step:h?h.textContent.trim().slice(0,22):'', cv:r?{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}:null, aw:cv?cv.width:0, ah:cv?cv.height:0};});
  console.log('S'+k,JSON.stringify(m));
  if(m.cv&&m.cv.w>0){await p.screenshot({path:'/tmp/pre2-canvas.png'});console.log('SHOT at',m.step);}
}
await p.screenshot({path:'/tmp/pre2.png'});
await br.close(); srv.kill();
