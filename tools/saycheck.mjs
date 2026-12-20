import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9141, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true,isMobile:true});
const logs=[]; page.on('console',m=>{const t=m.text(); if(/word_done|listen_done/.test(t)) logs.push(t);});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(900);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(400);}
await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){} try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
for(let t=0;t<40;t++){ const ok=await page.evaluate(()=>!!document.querySelector('.steps')); if(ok)break; await sleep(250); }
await sleep(1500);
/* نروح لخطوة ٢ «شوف الكلمة وقولها» */
const t0=Date.now();
await page.evaluate(()=>{const w=document.querySelector('.steps'); try{w.__complete(0)}catch(e){} const n=document.querySelector('.steps-next'); n.disabled=false; n.click();});
const snap=async(tag)=>page.evaluate((tag)=>{
  const n=document.querySelector('.steps-next');
  return {tag, disabled:!!n.disabled, lock:(document.querySelector('.steps-lock')||{}).textContent||'',
    card:(document.querySelector('.step-card[data-word-pic]')||{}).offsetParent!==null,
    cardText:((document.querySelector('.step-card[data-word-pic]')||{}).textContent||'').trim().slice(0,40),
    audioT: (window.__voiceAudio?Math.round(window.__voiceAudio.currentTime*100)/100:null),
    audioPaused:(window.__voiceAudio?!!window.__voiceAudio.paused:null),
    audioSrc:(window.__voiceAudio?String(window.__voiceAudio.src).split('/').pop():null)};
},tag);
for(const ms of [150,400,900,1500,2500,4000,6000,8500]){
  await sleep(ms-(ms===150?0:0));
  const s=await snap('t+'+ms);
  console.log(JSON.stringify(s), 'elapsed='+(Date.now()-t0));
  if(!s.disabled) break;
}
console.log('LOGS', JSON.stringify(logs));
await page.screenshot({path:'/tmp/say-step1.png'});
await br.close(); srv.kill();
