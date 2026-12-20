import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9147, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true,isMobile:true});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(1800);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(800);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){} try{App.go('#/dars/pre-quran/0')}catch(e){location.hash='#/dars/pre-quran/0'}});
for(let t=0;t<40;t++){ const ok=await page.evaluate(()=>!!document.querySelector('.steps')); if(ok)break; await sleep(250); }
await sleep(1800);
const btns=await page.evaluate(()=>[...document.querySelectorAll('.lesson-games .lg-btn')].map(b=>b.textContent.trim()));
console.log('LESSON GAME BUTTONS', JSON.stringify(btns));
const clicked=await page.evaluate(()=>{const b=[...document.querySelectorAll('.lg-btn')].find(x=>/ذاكرة/.test(x.textContent||'')); if(!b)return false; b.click(); return true;});
await sleep(2200);
const m=await page.evaluate(()=>{
  const cards=[...document.querySelectorAll('.mem-card')];
  const faces=cards.map(c=>c.textContent.trim());
  const counts={}; faces.forEach(f=>counts[f]=(counts[f]||0)+1);
  return {hash:location.hash, cards:cards.length, faces, allPaired:Object.values(counts).every(v=>v===2),
    singleLetter:faces.filter(f=>f.replace(/[\u064B-\u0652]/g,'').length<2), header:(document.querySelector('.play-top .round')||{}).textContent||''};
});
console.log('MEM', JSON.stringify(m));
await page.screenshot({path:'/tmp/memwords.png'});
await br.close(); srv.kill();
