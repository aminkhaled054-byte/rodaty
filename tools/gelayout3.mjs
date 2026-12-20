import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9139, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for(const vp of [{width:1280,height:720},{width:360,height:745}]){
  const page=await br.newPage(); await page.setViewport({...vp,deviceScaleFactor:1,hasTouch:true,isMobile:vp.width<500});
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
  await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
  await sleep(900);
  for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(400);}
  await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){} try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
  for(let t=0;t<40;t++){ const ok=await page.evaluate(()=>!!document.querySelector('.steps')); if(ok)break; await sleep(250); }
  await sleep(1200);
  // خطوة الكتابة = أول كارت فيه .tp-box
  await page.evaluate(()=>{
    const w=document.querySelector('.steps');
    for(let i=0;i<4;i++){try{w.__complete(i)}catch(e){}}
    const cards=[...w.querySelectorAll('.step-card')];
    const gi=cards.findIndex(c=>c.querySelector('.tp-box')||c.querySelector('canvas'));
    try{ w.__show(gi); }catch(e){}
    try{ document.querySelector('.dars-num').classList.add('late-step'); }catch(e){}
    try{ cards[gi].__mount && cards[gi].__mount(); }catch(e){}
  });
  await sleep(1500);
  const m=await page.evaluate(()=>{
    const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}};
    const cv=document.querySelector('canvas');
    const c=document.querySelector('.step-card canvas');
    const r=c?c.getBoundingClientRect():null;
    const hit=r?(()=>{const e=document.elementFromPoint(Math.round(r.x+r.width/2),Math.round(r.y+r.height/2));return e?(e.tagName+'.'+String(e.className)):null})():null;
    return {vh:innerHeight, canvas:R(c), box:R(document.querySelector('.tp-box')), next:R(document.querySelector('.steps-next')),
      body:R(document.querySelector('.steps-body')), card:R(document.querySelector('.step-card')),
      hit, cvW:c?c.width:0, cvH:c?c.height:0, bodyCls:document.body.className};
  });
  console.log(vp.width+'x'+vp.height, JSON.stringify(m));
  await page.screenshot({path:`/tmp/ge3-${vp.width}.png`});
  await page.close();
}
await br.close(); srv.kill();
