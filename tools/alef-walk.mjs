import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8965, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3200);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(900);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
for(let w=0;w<12;w++){const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(600);}
await sleep(2500);
const seen=[];
for(let i=1;i<=12;i++){
  const st=await page.evaluate(()=>{
    const d=document.querySelector('.step-dot.is-on');
    const title=document.querySelector('.step-card .step-h, .step-card h2, .step-card .step-title, .step-card .sa-h');
    const card=document.querySelector('.step-card');
    const txt=(card?card.innerText:'').replace(/\s+/g,' ').trim().slice(0,160);
    const again=document.querySelector('.say-again');
    const nextBtn=[...document.querySelectorAll('button')].find(b=>/التالي|كمّل|خلصت|يلا/.test((b.textContent||'').trim())&&b.offsetParent);
    const dots=document.querySelectorAll('.step-dot').length;
    return {dot:d?+d.dataset.step:null, dots, title:title?title.textContent.trim():null, txt,
      again: again?(again.textContent||'').trim():null, next: nextBtn?(nextBtn.textContent||'').trim():null,
      hash: location.hash, overlay: !!document.querySelector('.result, .lesson-done, .win')};
  });
  await page.screenshot({path:`test-artifacts/alef-step${i}.png`});
  seen.push({i, ...st});
  if (st.overlay || !st.next) break;
  const before = st.dot;
  let moved = false;
  for (let attempt = 0; attempt < 3 && !moved; attempt++) {
    const advanced = await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find(x => /التالي|كمّل|خلصت|يلا/.test((x.textContent || '').trim()) && x.offsetParent);
      if (b) { b.click(); return true; } return false;
    });
    if (!advanced) break;
    for (let w = 0; w < 40; w++) {          /* استنى لحد ١٢ ثانية لحد ما النقطة تتغيّر */
      await sleep(300);
      const now = await page.evaluate(() => { const d = document.querySelector('.step-dot.is-on'); return d ? +d.dataset.step : null; });
      if (now !== before) { moved = true; break; }
    }
  }
  if (!moved) { seen[seen.length - 1].stuck = true; break; }
  await sleep(1200);
}
console.log(JSON.stringify(seen,null,1));
await browser.close(); srv.kill();
