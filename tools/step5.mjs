import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8985, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1100);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3000);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(800);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
const dotNow=()=>page.evaluate(()=>{const d=document.querySelector('.step-dot.is-on'); return d?+d.dataset.step:null;});
const next=async()=>{await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b)b.click();}); await sleep(2200);};
await next(); await sleep(400); await next(); await sleep(600);
/* خطوة ٣: كمّل الرسم */
const strokes=await page.evaluate(()=>{const h=[...document.querySelectorAll('*')].find(e=>e.__pts&&e.__count); if(!h)return null; const n=h.__count(); const a=[]; for(let k=0;k<n;k++)a.push(h.__pts(k)); return {n,a};});
if(strokes){ for(let k=0;k<strokes.n;k++){ const pts=strokes.a[k]; await page.evaluate(async (pts)=>{
  const host=[...document.querySelectorAll('*')].find(e=>e.__pts&&e.__count); const cv=host.querySelector('canvas')||host;
  const pe=(t,x,y)=>new PointerEvent(t,{bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,pointerId:1,pointerType:'touch',isPrimary:true,buttons:1,pressure:0.5});
  cv.dispatchEvent(pe('pointerdown',pts[0][0],pts[0][1]));
  for(let i=1;i<pts.length;i++){ cv.dispatchEvent(pe('pointermove',pts[i][0],pts[i][1])); await new Promise(r=>setTimeout(r,12)); }
  cv.dispatchEvent(pe('pointerup',pts[pts.length-1][0],pts[pts.length-1][1]));
  await new Promise(r=>setTimeout(r,250));
}, pts); await sleep(500);} }
await next(); await sleep(800);
console.log('AT '+await dotNow());
/* خطوة ٤: بالونات «فين حرف أ» */
for(let i=0;i<10;i++){
  const clicked=await page.evaluate(()=>{
    const bs=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent && !b.classList.contains('is-done'));
    /* البالون بتاع «أ» بيترسم SVG فمفيش نص — بنعرفه من وجود svg جواه */
    const hit=bs.find(b=>b.querySelector('svg')) || bs.find(b=>(b.textContent||'').trim()==='أ');
    if(hit){ hit.click(); return 'balloon'; }
    return null;
  });
  await sleep(1400);
  const st=await page.evaluate(()=>{
    const bs=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent);
    const vis=document.querySelector('.step-node.step-card');
    return {balloons:bs.length, done:bs.filter(b=>b.classList.contains('is-done')).length, hasSvg:bs.filter(b=>b.querySelector('svg')).length,
      head:(document.querySelector('.balloon-head')||{}).textContent||'', tiles:document.querySelectorAll('.match-tile').length};
  });
  console.log('R'+i+' click='+clicked+' '+JSON.stringify(st));
  if(await dotNow()!==4) break;
  if(!clicked && !st.balloons) break;
}
console.log('AFTER_BALLOONS '+await dotNow());
const dump=await page.evaluate(()=>{
  const card=document.querySelector('.step-node.step-card')||document.querySelector('.step-card');
  const els=[...document.querySelectorAll('.step-node.step-card button, .step-node.step-card [onclick], .step-node.step-card .match-tile, .step-node.step-card .balloon')].filter(e=>e.offsetParent);
  return {text:(card?card.innerText:'').replace(/\s+/g,' ').slice(0,200),
    els:els.map(e=>({c:String(e.className).slice(0,30), t:(e.textContent||'').trim().slice(0,14), dis:e.disabled}))};
});
console.log('DUMP '+JSON.stringify(dump));
/* اللعبة التانية: «اسمع واختار» — ٥ جولات، دوس الخيار اللي نصه «أ» */
for(let i=0;i<14;i++){
  if(await dotNow()!==4) break;
  const picked=await page.evaluate(()=>{
    const opts=[...document.querySelectorAll('.opt')].filter(o=>o.offsetParent && !o.classList.contains('is-done'));
    let hit=opts.find(o=>(o.textContent||'').trim()==='أ') || opts.find(o=>o.querySelector('svg'));
    if(!hit){
      /* جولات الصور: اختار الصورة اللي كلمتها «أسد» */
      const byImg=opts.find(o=>{const im=o.querySelector('img'); if(!im)return false;
        const t=((im.getAttribute('alt')||'')+' '+(im.getAttribute('src')||'')).toLowerCase();
        return /أسد|asad|lion|\u0623\u0633\u062f/.test(t) || t.indexOf('asad')>=0;});
      hit=byImg;
    }
    if(hit){ hit.click(); return (hit.textContent||'svg').trim(); }
    return null;
  });
  await sleep(1500);
  console.log('G2_'+i+' pick='+picked);
  if(!picked) break;
}
const dump2=await page.evaluate(()=>{
  const card=document.querySelector('.step-node.step-card');
  const tiles=[...document.querySelectorAll('.match-tile')].filter(e=>e.offsetParent).map(e=>({c:String(e.className).slice(0,24),t:(e.textContent||'').trim().slice(0,10),p:e.getAttribute('data-pair'),done:e.classList.contains('is-done')}));
  return {text:(card?card.innerText:'').replace(/\s+/g,' ').slice(0,160), tiles};
});
console.log('DUMP2 '+JSON.stringify(dump2));
const dump3=await page.evaluate(()=>{
  const cards=[...document.querySelectorAll('.step-node.step-card')].filter(c=>c.offsetParent);
  const c=cards[0];
  const btns=[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>({c:String(b.className).slice(0,26),t:(b.textContent||'').trim().slice(0,12)}));
  return {visibleCards:cards.length, text:(c?c.innerText:'').replace(/\s+/g,' ').slice(0,220), btns:btns.slice(0,10)};
});
console.log('DUMP3 '+JSON.stringify(dump3));
console.log('AFTER_MATCH '+await dotNow());
await next(); await sleep(1200);
console.log('FINAL '+await dotNow());
await page.screenshot({path:'test-artifacts/alef-card-5.png'});
await browser.close(); srv.kill();
