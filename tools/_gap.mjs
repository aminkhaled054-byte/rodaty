import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const sizes=[[360,791],[390,844],[412,915]];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT=9081;
const B='http://127.0.0.1:'+PORT;
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for(const [W,H] of sizes){
  const page=await br.newPage(); await page.setViewport({width:W,height:H,deviceScaleFactor:2});
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3000);
  for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(700);}
  await page.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/11';}); await sleep(3300);
  await page.evaluate(()=>{try{window.__lessonSteps.__show(3);}catch(e){}}); await sleep(1800);
  for(let i=0;i<3;i++){ await page.evaluate(k=>{const el=document.querySelectorAll('.fl-card')[k]; if(el) el.click();}, i); await sleep(800); if(await page.evaluate(()=>!!document.querySelector('.fl-card.is-solved'))) break; }
  await sleep(600);
  const m=await page.evaluate(()=>{
    const card=document.querySelector('.step-card.step-pos');
    if(!card) return null;
    const cr=card.getBoundingClientRect();
    let last=0;
    [...card.querySelectorAll('*')].forEach(e=>{const b=e.getBoundingClientRect(); if(b.height>2 && b.width>2 && b.bottom>last && b.bottom<=cr.bottom+2) last=b.bottom;});
    const tabs=document.getElementById('tabs');
    const tabTop=tabs?tabs.getBoundingClientRect().top:window.innerHeight;
    const foot=document.querySelector('.steps-foot');
    const fr=foot?foot.getBoundingClientRect():null;
    return {cardH:Math.round(cr.height), contentH:Math.round(last-cr.top), empty:Math.round(cr.bottom-last),
      emptyPct:Math.round(100*(cr.bottom-last)/cr.height), cardBottom:Math.round(cr.bottom), tabTop:Math.round(tabTop),
      gapToTabs:Math.round(tabTop-cr.bottom), footTop:fr?Math.round(fr.top):null, vh:window.innerHeight};
  });
  console.log(W+'x'+H, JSON.stringify(m));
  await page.screenshot({path:'/downloads/step4-'+W+'.png'});
  await page.close();
}
await br.close(); srv.kill();
