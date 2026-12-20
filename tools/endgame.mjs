import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9148, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
async function boot(page){
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(1800);
  await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
  await sleep(800);
  for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
  await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){} try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
  for(let t=0;t<40;t++){ const ok=await page.evaluate(()=>!!document.querySelector('.steps')); if(ok)break; await sleep(250); }
  await sleep(1500);
}
const clickSel=async(page,sel)=>{const b=await page.evaluate((sel)=>{const e=document.querySelector(sel); if(!e)return null; const r=e.getBoundingClientRect(); if(!r.width)return null; return {x:r.x+r.width/2,y:r.y+r.height/2};},sel); if(!b)return false; await page.mouse.click(b.x,b.y); return true;};
async function toGame(page){
  for(let i=0;i<5;i++){
    await page.evaluate((i)=>{const w=document.querySelector('.steps'); try{w.__complete(i)}catch(e){}},i);
    await sleep(200); if(!await clickSel(page,'.steps-next')) break; await sleep(800);
  }
}
async function play(page){
  for(let k=0;k<5;k++){
    const t=await page.evaluate(()=>{
      const row=document.querySelector('.count-row'); if(!row) return {err:'no-row'};
      const n=+row.getAttribute('data-n'); const ar=String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
      const btn=[...document.querySelectorAll('.opt')].find(o=>o.offsetParent!==null && String(o.textContent||'').trim()===ar);
      if(!btn) return {err:'no-btn'};
      const r=btn.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};
    });
    if(t.err) return t;
    await page.mouse.click(t.x,t.y); await sleep(1150);
  }
  return {ok:1};
}
const state=(page)=>page.evaluate(()=>{
  const host=document.querySelector('.ge-host'); const ov=document.querySelector('.cel-overlay');
  return {ov:!!ov, op:ov?getComputedStyle(ov).opacity:null, hostLen:host?host.innerHTML.trim().length:null,
    hostText:(host?host.textContent.trim().slice(0,26):null), nextDis:!!document.querySelector('.steps-next').disabled,
    step:[...document.querySelectorAll('.step-dot')].findIndex(d=>d.classList.contains('is-on'))};
});
{
  const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true,isMobile:true});
  await boot(page);
  await toGame(page);
  await page.evaluate(()=>{const w=document.querySelector('.steps'); const o=w.__complete; window.__calls=[]; w.__complete=function(i,a){ window.__calls.push([i,!!a]); return o.apply(w,arguments); };});
  await play(page); await sleep(1200);
  console.log('A end', JSON.stringify(await state(page)));
  const c=await clickSel(page,'.celeb-go'); await sleep(900);
  console.log('A after-kmmel clicked='+c, JSON.stringify(await state(page)));
  console.log('A calls', JSON.stringify(await page.evaluate(()=>window.__calls)));
  console.log('A done[]', JSON.stringify(await page.evaluate(()=>{const w=document.querySelector('.steps'); return [0,1,2,3,4,5,6,7].map(i=>!!(w.__done&&w.__done(i)));})));
  console.log('A force complete(5)', JSON.stringify(await page.evaluate(()=>{const w=document.querySelector('.steps'); w.__complete(5); return {dis:!!document.querySelector('.steps-next').disabled};})));
  console.log('A cards', JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('.step-card')].map((c,i)=>({i,vis:c.offsetParent!==null,cls:c.className,txt:(c.textContent||'').trim().slice(0,14)})))));
  await page.close();
}
{
  const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true,isMobile:true});
  await boot(page); await toGame(page);
  await page.addStyleTag({content:'.cel-overlay{opacity:0 !important;animation:none !important}'});
  await play(page); await sleep(1200);
  console.log('B right-after-end', JSON.stringify(await state(page)));
  await sleep(2200);
  console.log('B +2.2s', JSON.stringify(await state(page)));
  await page.screenshot({path:'/tmp/eg-b.png'});
  await page.close();
}
await br.close(); srv.kill();
