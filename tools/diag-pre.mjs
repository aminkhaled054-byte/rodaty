import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9371, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(450);}

// 1) step-count stability for pre-numbers/0
for (const route of ['pre-numbers/0','pre-quran/0']) {
  await page.evaluate(r=>{location.hash='#/dars/'+r;}, route);
  await sleep(600);
  const probe=[];
  for (const t of [600,600,800,1200,2000]) { await sleep(t);
    probe.push(await page.evaluate(()=>{const w=document.querySelector('.steps'); return (w&&w.__count?w.__count():document.querySelectorAll('.step-card').length)+'/'+document.querySelectorAll('.step-card').length;}));
  }
  console.log(route,'count at +0.6/1.2/2/3.2/5.2s:',probe.join(' → '));
}

// 2) overflow detail on pre-quran/0
await page.evaluate(()=>{location.hash='#/dars/pre-quran/0';}); await sleep(2600);
const ov=await page.evaluate(()=>{
  const H=window.innerHeight, W=window.innerWidth;
  const out=[];
  [...document.querySelectorAll('#app *')].forEach(e=>{const b=e.getBoundingClientRect(); if(b.width<2||b.height<2)return;
    if(b.bottom>H+1||b.right>W+1) out.push({tag:e.tagName.toLowerCase(),cls:(e.className||'').toString().slice(0,40),id:e.id,
      w:Math.round(b.width),h:Math.round(b.height),top:Math.round(b.top),bottom:Math.round(b.bottom),right:Math.round(b.right),
      over:Math.round(b.bottom-H)});});
  const de=document.documentElement, sc=document.querySelector('.screen,.page,#app');
  return {H,W,docScroll:de.scrollHeight,bodyScroll:document.body.scrollHeight,
    appScroll:(document.querySelector('#app')||{}).scrollHeight, top:out.slice(0,14), n:out.length,
    stepsH:(document.querySelector('.steps')||{}).clientHeight};
});
console.log(JSON.stringify(ov,null,1));
await page.screenshot({path:'/downloads/pre-quran-0-390.png'});
await page.setViewport({width:360,height:791}); await sleep(900);
await page.screenshot({path:'/downloads/pre-quran-0-360.png'});
const ov2=await page.evaluate(()=>{const H=innerHeight,W=innerWidth;let m=0,who='';
  [...document.querySelectorAll('#app *')].forEach(e=>{const b=e.getBoundingClientRect(); if(b.width<2||b.height<2)return; const o=Math.round(b.bottom-H); if(o>m){m=o;who=e.tagName.toLowerCase()+'.'+(e.className||'').toString().slice(0,30);}});
  return {H,W,maxOver:m,who,docScroll:document.documentElement.scrollHeight};});
console.log('360x791:',JSON.stringify(ov2));
await br.close(); srv.kill();
