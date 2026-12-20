import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9197, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true});
await page.evaluateOnNewDocument(()=>{ window.__played=[]; const A=window.Audio; window.Audio=function(s){ try{window.__played.push(String(s));}catch(e){} return new A(s); };
  const P=HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play=function(){ try{window.__played.push('play:'+(this.currentSrc||this.src||'').split('/').pop());}catch(e){} return P.apply(this,arguments).catch(()=>{}); }; });
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(2500);
try{await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});}catch(e){}
await sleep(1300);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{Students.skipAsk&&Students.skipAsk()}catch(e){}});
const sura=await page.evaluate(()=>typeof window.SuraAudio);
/* دخول درس وخروج منه فورًا */
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/6')}catch(e){location.hash='#/dars/pre-letters/6'}}); await sleep(2500);
await page.evaluate(()=>{window.__played=[];});
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/1')}catch(e){location.hash='#/dars/pre-letters/1'}}); await sleep(1200);
await page.evaluate(()=>{try{App.go('#/book/pre-letters')}catch(e){location.hash='#/book/pre-letters'}}); await sleep(7000);
const played=await page.evaluate(()=>window.__played.slice(0,10));
console.log(JSON.stringify({SuraAudio:sura, afterExit:played}, null, 1));
await br.close(); srv.kill();
