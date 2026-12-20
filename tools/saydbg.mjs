import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9142, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true,isMobile:true});
page.on('console',m=>console.log('PAGE:',m.text().slice(0,160)));
page.on('pageerror',e=>console.log('ERR:',String(e).slice(0,200)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(900);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(400);}
await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){} try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
for(let t=0;t<40;t++){ const ok=await page.evaluate(()=>!!document.querySelector('.steps')); if(ok)break; await sleep(250); }
await sleep(1800);
console.log('WIRING', JSON.stringify(await page.evaluate(()=>{
  const c=document.querySelector('[data-word-pic]');
  const w=document.querySelector('.steps');
  return {hasCard:!!c, noAuto:c?c.getAttribute('data-no-auto'):null, armed:c?!!c.__armed:null,
    rep:!!document.querySelector('.word-listen'), sayAgain:!!(c&&c.__sayAgain),
    showHooked:!!(w&&w.__show&&String(w.__show).indexOf('speak')>=0), hasShow:!!(w&&w.__show)};
})));
await page.evaluate(()=>{const w=document.querySelector('.steps'); try{w.__complete(0)}catch(e){} });
await sleep(300);
const box=await page.evaluate(()=>{const n=document.querySelector('.steps-next'); const r=n.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,dis:n.disabled};});
console.log('NEXT', JSON.stringify(box));
await page.mouse.click(box.x, box.y);
await sleep(400);
for(const ms of [400,1200,2500,4000,9000]){
  if(ms>400) await sleep(ms- (ms===1200?400:ms===2500?1200:ms===4000?2500:4000));
  console.log('T'+ms, JSON.stringify(await page.evaluate(()=>({dis:!!document.querySelector('.steps-next').disabled,
    cur:(window.__voiceAudio?{t:Math.round(window.__voiceAudio.currentTime*100)/100,p:window.__voiceAudio.paused,src:String(window.__voiceAudio.src).split('/').pop()}:null),
    lock:(document.querySelector('.steps-lock')||{}).textContent||''}))));
}
console.log('WORDLOG', JSON.stringify(await page.evaluate(()=>window.__wordLog||null)));
console.log('CARDS', JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('.step-card')].map((c,i)=>({i,vis:c.offsetParent!==null,wrap:[...document.querySelectorAll('.steps')].indexOf(c.closest('.steps'))})))));
console.log('WRAPS', JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('.steps')].map(w=>({cards:w.querySelectorAll('.step-card').length, vis:w.offsetParent!==null})))));
await br.close(); srv.kill();
