/* خمس لقطات لدرس «ألف» — خطوة ١→٥ على ٣٦٠×٧٤٥ */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9002, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3000);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1400);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(700);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(3200);
const dot=()=>page.evaluate(()=>{const d=document.querySelector('.step-dot.is-on'); return d?+d.dataset.step:null;});
const next=async(w=2400)=>{await page.evaluate(()=>{const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b)b.click();}); await sleep(w);};
await page.screenshot({path:'test-artifacts/alef-step1.png'}); console.log('shot 1 dot='+await dot());
await next(2000);
await page.screenshot({path:'test-artifacts/alef-step2.png'}); console.log('shot 2 dot='+await dot());
await next(2000);
await sleep(600);
await page.screenshot({path:'test-artifacts/alef-step3.png'}); console.log('shot 3 dot='+await dot());
/* اكتب: الضربتين */
const strokes=await page.evaluate(()=>{const h=[...document.querySelectorAll('*')].find(e=>e.__pts&&e.__count); if(!h)return null; const c=h.__count(); const a=[]; for(let k=0;k<c;k++)a.push(h.__pts(k)); return {c,a};});
if(strokes){ for(let k=0;k<strokes.c;k++){ await page.evaluate(async(pts)=>{
  const host=[...document.querySelectorAll('*')].find(e=>e.__pts&&e.__count); const cv=host.querySelector('canvas');
  const pe=(t,x,y)=>new PointerEvent(t,{bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,pointerId:1,pointerType:'touch',isPrimary:true,buttons:1,pressure:0.5});
  cv.dispatchEvent(pe('pointerdown',pts[0][0],pts[0][1]));
  for(let i=1;i<pts.length;i++){ cv.dispatchEvent(pe('pointermove',pts[i][0],pts[i][1])); await new Promise(r=>setTimeout(r,14)); }
  cv.dispatchEvent(pe('pointerup',pts[pts.length-1][0],pts[pts.length-1][1]));
  await new Promise(r=>setTimeout(r,300));
}, strokes.a[k]); await sleep(600);} }
await sleep(2600);
/* العب: لف لحد جولة الصور */
for(let i=0;i<20;i++){
  const r=await page.evaluate(()=>{
    if(document.querySelector('.cel-overlay')) return 'celeb';
    const bs=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent&&!b.classList.contains('is-done'));
    if(bs.length){ (bs.find(b=>b.querySelector('svg'))||bs[0]).click(); return 'b'; }
    const opts=[...document.querySelectorAll('.opt')].filter(b=>b.offsetParent&&!b.disabled);
    if(opts.length){ const pic=opts.find(o=>o.querySelector('img')); if(pic){ return 'pic-ready'; } (opts.find(o=>(o.textContent||'').trim()==='أ')||opts[0]).click(); return 'opt'; }
    return 'n';
  });
  if(r==='pic-ready') break;
  if(r==='celeb') break;
  await sleep(1500);
}
await sleep(400);
await page.screenshot({path:'test-artifacts/alef-step4.png'}); console.log('shot 4 dot='+await dot());
/* كمّل الألعاب لحد كارت الاحتفال */
for(let k=0;k<26;k++){
  const r=await page.evaluate(()=>{
    if(document.querySelector('.cel-overlay')) return 'celeb';
    const bs=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent&&!b.classList.contains('is-done'));
    if(bs.length){ (bs.find(b=>b.querySelector('svg'))||bs[0]).click(); return 'b'; }
    const opts=[...document.querySelectorAll('.opt')].filter(b=>b.offsetParent&&!b.disabled);
    if(opts.length){ const pic=opts.find(o=>o.querySelector('img'))||opts[0]; pic.click(); return 'o'; }
    return 'n';
  });
  if(r==='celeb') break;
  await sleep(1400);
}
await sleep(900);
await page.screenshot({path:'test-artifacts/alef-step4-celeb.png'});
/* كمّل لحد خطوة ٥ */
for(let k=0;k<8;k++){
  const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('.celeb-go')].find(x=>x.offsetParent); if(b){b.click(); return 'celeb';} const n=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent&&!x.disabled); if(n){n.click(); return 'next';} return null;});
  if(!c) break;
  await sleep(2200);
  if(await dot()===5) break;
}
await sleep(1600);
await page.screenshot({path:'test-artifacts/alef-step5.png'}); console.log('shot 5 dot='+await dot());
await br.close(); srv.kill();
