import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9621'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage();
await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
await p.setViewport({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
p.on('requestfailed',r=>{const u=r.url();if(/\.mp3/.test(u))console.log('REQFAIL',u.split('/').pop(),r.failure()&&r.failure().errorText)});
p.on('response',r=>{const u=r.url();if(/\.mp3/.test(u))console.log('MP3',r.status(),u.split('/').pop())});
await p.goto('http://127.0.0.1:9621/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1500);
await p.evaluate(()=>{
  window.__log=[];
  if(window.Voice&&Voice.play){const o=Voice.play;Voice.play=function(k,op){const rec={k:String(k),ok:null};window.__log.push(rec);const pr=o.apply(this,arguments);if(pr&&pr.then)pr.then(v=>{rec.ok=v});return pr;};}
  try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/dars/kg1-ar-letters/0';
}); await sleep(3000);
// دوس «اسمع» في كل خطوة
for(const idx of [0,1,2,3]){
  await p.evaluate(i=>{const w=document.querySelector('.steps');if(w&&w.__show)w.__show(i);},idx); await sleep(1200);
  const tapped=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].filter(x=>/اسمع/.test(x.textContent||''));if(b[0]){b[0].click();return b[0].textContent.trim().slice(0,20)}return 'none'});
  console.log('STEP'+idx,'tap:',tapped); await sleep(1500);
}
const l1=await p.evaluate(()=>window.__log.slice(0,12));
console.log('LOG',JSON.stringify(l1));
await br.close(); srv.kill();
