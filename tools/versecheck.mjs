import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9152, B='http://127.0.0.1:'+PORT;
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
await sleep(1600);
const click=async(sel)=>{const b=await page.evaluate((s)=>{const e=document.querySelector(s); if(!e)return null; const r=e.getBoundingClientRect(); if(!r.width)return null; return {x:r.x+r.width/2,y:r.y+r.height/2};},sel); if(!b)return false; await page.mouse.click(b.x,b.y); return true;};
for(let i=0;i<7;i++){
  await page.evaluate((i)=>{const w=document.querySelector('.steps'); try{w.__complete(i)}catch(e){}},i);
  await sleep(250);
  const q=await page.evaluate(()=>{const c=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent!==null); return c?(c.textContent||''):'';});
  console.log('step'+i, q.slice(0,30));
  if(/رتّب كلمات|رتّب الآية/.test(q)) break;
  if(!await click('.steps-next')) break; await sleep(700);
}
await sleep(900);
const m=await page.evaluate(()=>{
  const TASH=/[\u064B-\u0652\u0670]/;
  const btns=[...document.querySelectorAll('.verse-w')].filter(b=>b.offsetParent!==null).map(b=>({t:b.textContent.trim(), tash:TASH.test(b.textContent), span:!!b.querySelector('.verse-t'), iso:b.querySelector('.verse-t')?getComputedStyle(b.querySelector('.verse-t')).unicodeBidi:null}));
  return {q:(document.querySelector('.q')||{}).textContent||'', btns, withTash:btns.filter(b=>b.tash).length, total:btns.length, spans:btns.filter(b=>b.span).length};
});
console.log('VERSE', JSON.stringify(m));
await page.screenshot({path:'/tmp/verse.png'});
await br.close(); srv.kill();
