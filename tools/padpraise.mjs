import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9156, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true,isMobile:true});
const logs=[]; page.on('console',m=>{const t=m.text(); if(/pad_done/.test(t)) logs.push(t);});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(1800);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(800);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){} try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
for(let t=0;t<40;t++){ const ok=await page.evaluate(()=>!!document.querySelector('.steps')); if(ok)break; await sleep(250); }
await sleep(1500);
for(let i=0;i<4;i++){ await page.evaluate((i)=>{const w=document.querySelector('.steps'); try{w.__complete(i)}catch(e){}},i); await sleep(200);
  const b=await page.evaluate(()=>{const n=document.querySelector('.steps-next'); const r=n.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,dis:n.disabled};});
  if(!b.dis){ await page.mouse.click(b.x,b.y); await sleep(800);} }
/* خطوة الكتابة ظاهرة — نستدعي نجاح اللوحة مباشرة (نفس ما بيعمله المسار الحقيقي) */
const before=await page.evaluate(()=>({step:[...document.querySelectorAll('.step-dot')].findIndex(d=>d.classList.contains('is-on')),
  padText:(document.querySelector('.tp-head')||{}).textContent||''}));
await page.evaluate(()=>{ const cv=document.querySelector('canvas.tp-canvas'); try{ cv.__tpDone && cv.__tpDone(); }catch(e){} try{ document.querySelector('.tp-card').__done && document.querySelector('.tp-card').__done(); }catch(e){} });
/* لو مفيش API مباشر: نضرب كل الدوال المتاحة */
await sleep(300);
const mid=await page.evaluate(()=>({step:[...document.querySelectorAll('.step-dot')].findIndex(d=>d.classList.contains('is-on')),
  praise:!!document.querySelector('.praise, .pr-burst, .gt-won'),
  padText:(document.querySelector('.tp-head')||{}).textContent||''}));
await sleep(1500);
const after=await page.evaluate(()=>({step:[...document.querySelectorAll('.step-dot')].findIndex(d=>d.classList.contains('is-on'))}));
console.log(JSON.stringify({before, mid, after, logs}));
await br.close(); srv.kill();
