import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9146, B='http://127.0.0.1:'+PORT;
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
{
  const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true,isMobile:true});
  await boot(page);
  const okListen=await clickSel(page,'.step-card button.btn.teal.wide');
  const t0=Date.now(); let at2=null;
  for(let i=0;i<40;i++){ await sleep(300);
    const s=await page.evaluate(()=>({dot:[...document.querySelectorAll('.step-dot')].findIndex(d=>d.classList.contains('is-on')), dis:!!document.querySelector('.steps-next').disabled, word:!!document.querySelector('.step-card[data-word-pic]')&&document.querySelector('.step-card[data-word-pic]').offsetParent!==null}));
    if(s.word&&at2===null) at2=Date.now()-t0;
    if(s.word && !s.dis){ console.log('STEP2 opened+unlocked at', Date.now()-t0,'ms (card visible at',at2,'ms) listenClick='+okListen); break; }
    if(Date.now()-t0>12000){ console.log('STEP2 STILL LOCKED at 12s', JSON.stringify(s)); break; }
  }
  await page.close();
}
for(let run=1;run<=2;run++){
  const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true,isMobile:true});
  await boot(page);
  for(let i=0;i<5;i++){
    await page.evaluate((i)=>{const w=document.querySelector('.steps'); try{w.__complete(i)}catch(e){}},i);
    await sleep(200);
    if(!await clickSel(page,'.steps-next')) break;
    await sleep(800);
  }
  for(let k=0;k<5;k++){
    const t=await page.evaluate(()=>{
      const row=document.querySelector('.count-row'); if(!row) return {err:'no-row'};
      const n=+row.getAttribute('data-n'); const ar=String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
      const btn=[...document.querySelectorAll('.opt')].find(o=>o.offsetParent!==null && String(o.textContent||'').trim()===ar);
      if(!btn) return {err:'no-btn', ar};
      const r=btn.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};
    });
    if(t.err){ console.log('RUN'+run,'round',k,t.err); break; }
    await page.mouse.click(t.x,t.y); await sleep(1200);
  }
  await sleep(2600);
  const end=await page.evaluate(()=>{
    const host=document.querySelector('.ge-host'); const ov=document.querySelector('.cel-overlay');
    return {overlay:!!ov, hostLen:(host?host.innerHTML.trim().length:null), hostText:(host?host.textContent.trim().slice(0,30):null),
      nextDis:!!document.querySelector('.steps-next').disabled, lock:(document.querySelector('.steps-lock')||{}).textContent||'',
      contBtn:!!document.querySelector('.play-cont, .celeb-go')};
  });
  console.log('RUN'+run+' END', JSON.stringify(end));
  await page.screenshot({path:`/tmp/rf-${run}.png`});
  await page.close();
}
await br.close(); srv.kill();
