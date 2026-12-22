import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9581'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9581/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1500);
await p.evaluate(()=>{window.__played=[];if(window.Voice&&Voice.play){const o=Voice.play;Voice.play=function(k){try{window.__played.push(String(k)+'@'+Date.now()%100000)}catch(e){};return o.apply(this,arguments)}};
  try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3200);
// step 3
await p.evaluate(()=>{const w=document.querySelector('.steps');if(w&&w.__show)w.__show(2);}); await sleep(1600);
const s3=await p.evaluate(()=>{const l=document.querySelector('.steps-lock');const r=l?l.getBoundingClientRect():null;const nb=[...document.querySelectorAll('button')].filter(b=>{const q=b.getBoundingClientRect();return q.width>140&&q.bottom>window.innerHeight-140});return {lock:r?{y:Math.round(r.y),b:Math.round(r.bottom),txt:l.textContent.slice(0,26)}:null, vh:window.innerHeight, barTop:nb.length?Math.round(nb[0].getBoundingClientRect().top):null};});
console.log('STEP3',JSON.stringify(s3));
await p.screenshot({path:'/tmp/s390-step3-fixed.png'});
// wrong answer audio order
await p.evaluate(()=>{window.__played=[]; location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
const before=await p.evaluate(()=>({opts:[...document.querySelectorAll('.ts-opt')].map(o=>o.textContent.trim())}));
await p.evaluate(()=>{const o=[...document.querySelectorAll('.ts-opt')];const bad=o.find(x=>!/أَسَد/.test(x.textContent));if(bad)bad.click();}); await sleep(2200);
const wrong=await p.evaluate(()=>({played:window.__played||[], fb:(document.querySelector('.ts-fb')||{}).textContent||''}));
console.log('WRONG',JSON.stringify({opts:before.opts, ...wrong}));
await br.close(); srv.kill();
