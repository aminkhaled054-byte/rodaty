import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9691'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9691/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1400);
await p.evaluate(()=>{try{App.state.learned['dars_pre-numbers-2']=true}catch(e){}; location.hash='#/dars/pre-numbers/2';}); await sleep(3000);
for(const i of [1,2,3,4,5]){
  await p.evaluate(k=>{const w=document.querySelector('.steps');if(w&&w.__show)w.__show(k);},i); await sleep(1300);
  const m=await p.evaluate(()=>{const cv=document.querySelector('canvas');const r=cv?cv.getBoundingClientRect():null;const h=document.querySelector('.step-h');const box=cv&&cv.closest('.tp-box');const br2=box?box.getBoundingClientRect():null;return {step:h?h.textContent.trim().slice(0,20):'',cv:r?{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}:null,aw:cv?cv.width:0,ah:cv?cv.height:0,box:br2?{x:Math.round(br2.x),w:Math.round(br2.width),h:Math.round(br2.height)}:null};});
  console.log('S'+i,JSON.stringify(m));
  if(m.cv&&m.cv.w>0&&(m.cv.w>700||m.cv.x<0)){await p.screenshot({path:'/tmp/pre2-bad.png'});console.log('BADSHOT',m.step);}
}
await br.close(); srv.kill();
