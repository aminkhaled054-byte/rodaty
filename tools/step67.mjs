import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9151, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
async function boot(page,route){
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(1800);
  await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
  await sleep(800);
  for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
  await page.evaluate((r)=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){} try{App.go(r)}catch(e){location.hash=r}},route);
  for(let t=0;t<40;t++){ const ok=await page.evaluate(()=>!!document.querySelector('.steps')); if(ok)break; await sleep(250); }
  await sleep(1600);
}
const click=async(page,sel)=>{const b=await page.evaluate((s)=>{const e=document.querySelector(s); if(!e)return null; const r=e.getBoundingClientRect(); if(!r.width)return null; return {x:r.x+r.width/2,y:r.y+r.height/2};},sel); if(!b)return false; await page.mouse.click(b.x,b.y); return true;};
/* (أ) ذاكرة درس القرآن عبر خطوات الدرس (مش زرار اللعبة) */
{
  const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true,isMobile:true});
  await boot(page,'#/dars/pre-quran/0');
  const cards=await page.evaluate(()=>[...document.querySelectorAll('.step-card')].map((c,i)=>({i,txt:(c.textContent||'').trim().slice(0,18)})));
  console.log('QURAN cards', JSON.stringify(cards));
  /* نمشي على الخطوات لحد خطوة الذاكرة */
  for(let i=0;i<7;i++){
    await page.evaluate((i)=>{const w=document.querySelector('.steps'); try{w.__complete(i)}catch(e){}},i);
    await sleep(250);
    const cur=await page.evaluate(()=>[...document.querySelectorAll('.step-card')].findIndex(c=>c.offsetParent!==null));
    const title=await page.evaluate(()=>{const c=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent!==null); return c?(c.textContent||'').trim().slice(0,40):'';});
    if(/الذاكرة|ذاكرة/.test(title)){
      await sleep(800);
      const mem=await page.evaluate(()=>({head:(document.querySelector('.play-top .round')||{}).textContent||'', faces:[...document.querySelectorAll('.mem-card')].map(c=>c.textContent.trim()).slice(0,8)}));
      console.log('QURAN mem step', JSON.stringify(mem)); break;
    }
    if(!await click(page,'.steps-next')) { console.log('QURAN stuck at', i, title); break; }
    await sleep(700);
  }
  await page.close();
}
/* (ب) لعبة «رتّب الأرقام» — عناصر فوق الأزرار + دوسة على الأصغر */
{
  const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true,isMobile:true});
  await boot(page,'#/dars/pre-numbers/2');
  for(let i=0;i<8;i++){
    await page.evaluate((i)=>{const w=document.querySelector('.steps'); try{w.__complete(i)}catch(e){}},i);
    await sleep(200);
    const q=await page.evaluate(()=>{const c=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent!==null); return c?(c.textContent||''):'';});
    if(/اضغط الأرقام|رتّب الأرقام/.test(q)) break;
    if(!await click(page,'.steps-next')) break; await sleep(700);
  }
  await sleep(600);
  const info=await page.evaluate(()=>{
    const btns=[...document.querySelectorAll('.opt')].filter(b=>b.offsetParent!==null);
    const row=document.querySelector('.count-row');
    return {head:(document.querySelector('.play-top .round')||{}).textContent||'',
      btns:btns.map(b=>{const r=b.getBoundingClientRect(); const e=document.elementFromPoint(Math.round(r.x+r.width/2),Math.round(r.y+r.height/2));
        return {t:b.textContent.trim(), y:Math.round(r.y), hit:e?e.tagName+'.'+String(e.className).split(' ')[0]:null};})};
  });
  console.log('ORDER step', JSON.stringify(info));
  /* دوسة على أصغر رقم */
  const tap=await page.evaluate(()=>{
    const btns=[...document.querySelectorAll('.opt')].filter(b=>b.offsetParent!==null);
    const AR='٠١٢٣٤٥٦٧٨٩';
    let best=null;
    btns.forEach(b=>{const v=AR.indexOf(String(b.textContent||'').trim()); if(v>=0 && (best===null||v<best.v)) best={v,b};});
    if(!best) return null; const r=best.b.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,v:best.v};
  });
  if(tap){ await page.mouse.click(tap.x,tap.y); await sleep(900); }
  const after=await page.evaluate(()=>({head:(document.querySelector('.play-top .round')||{}).textContent||'', correct:document.querySelectorAll('.opt.correct').length}));
  console.log('ORDER after tap', JSON.stringify({tap, after}));
  await page.screenshot({path:'/tmp/order.png'});
  await page.close();
}
await br.close(); srv.kill();
