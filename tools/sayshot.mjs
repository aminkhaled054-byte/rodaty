import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9143, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for(const vp of [{width:1280,height:720},{width:360,height:745}]){
  const page=await br.newPage(); await page.setViewport({...vp,deviceScaleFactor:1,hasTouch:true,isMobile:vp.width<500});
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
  await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
  await sleep(900);
  for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(400);}
  await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){} try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
  for(let t=0;t<40;t++){ const ok=await page.evaluate(()=>!!document.querySelector('.steps')); if(ok)break; await sleep(250); }
  await sleep(1500);
  await page.evaluate(()=>{const w=document.querySelector('.steps'); try{w.__complete(0)}catch(e){} const n=document.querySelector('.steps-next'); n.disabled=false; n.click();});
  await sleep(2600);
  const m=await page.evaluate(()=>{
    const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {y:Math.round(r.y),b:Math.round(r.bottom),h:Math.round(r.height)}};
    return {vh:innerHeight, dis:!!document.querySelector('.steps-next').disabled, lock:(document.querySelector('.steps-lock')||{}).textContent||'',
      next:R(document.querySelector('.steps-next')), card:R(document.querySelector('.step-card[data-word-pic]')),
      rep:R(document.querySelector('.word-listen')), body:R(document.querySelector('.steps-body')),
      scroll:(()=>{const b=document.querySelector('.steps-body');return {sh:b.scrollHeight,ch:b.clientHeight}})()};
  });
  console.log(vp.width+'x'+vp.height, JSON.stringify(m));
  await page.screenshot({path:`/tmp/say-${vp.width}.png`});
  await page.close();
}
await br.close(); srv.kill();
