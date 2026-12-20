import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9153, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true,isMobile:true});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(1800);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(800);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){} try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
for(let t=0;t<40;t++){ const ok=await page.evaluate(()=>!!document.querySelector('.steps')); if(ok)break; await sleep(250); }
await sleep(1500);
for(let i=0;i<5;i++){
  await page.evaluate((i)=>{const w=document.querySelector('.steps'); try{w.__complete(i)}catch(e){}},i);
  await sleep(200);
  const b=await page.evaluate(()=>{const n=document.querySelector('.steps-next'); const r=n.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,dis:n.disabled};});
  if(b.dis) break; await page.mouse.click(b.x,b.y); await sleep(800);
}
const cap=await page.evaluate(()=>({numberMax:(window.Unlock&&Unlock.numberMax)?Unlock.numberMax():null}));
const rounds=[];
for(let k=0;k<5;k++){
  const t=await page.evaluate(()=>{
    const row=document.querySelector('.count-row'); if(!row) return null;
    const n=+row.getAttribute('data-n'); const ar=String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
    const btn=[...document.querySelectorAll('.opt')].find(o=>o.offsetParent!==null && String(o.textContent||'').trim()===ar);
    if(!btn) return {n, err:1};
    const r=btn.getBoundingClientRect(); return {n, x:r.x+r.width/2, y:r.y+r.height/2, opts:[...document.querySelectorAll('.opt')].filter(o=>o.offsetParent!==null).map(o=>o.textContent.trim())};
  });
  if(!t) break; rounds.push(t);
  if(t.err) break;
  await page.mouse.click(t.x,t.y); await sleep(1150);
}
console.log('CAP', JSON.stringify(cap), 'ROUNDS', JSON.stringify(rounds.map(r=>({n:r.n,opts:r.opts}))));
await br.close(); srv.kill();
