import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9435, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const IDX=+(process.argv[2]||4);
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:791});
const reach=async()=>{
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3800);
  for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;});}catch(e){} if(!c)break; await sleep(500);}
  await page.evaluate(i=>{location.hash='#/dars/kg1-ar-letters/'+i;},IDX); await sleep(2600);
  for(let s=0;s<9;s++){
    /* زرار «خلصت» جوّه كارت التتبع هو اللي بيقفل الخطوة — المسار لوحده بيوصل ١٠٠٪ */
const btns=await page.evaluate(()=>{const vis=x=>x.offsetParent!==null;
  return [...document.querySelectorAll('#app button')].filter(vis).map(x=>(x.textContent||'').trim().slice(0,16));});
console.log('  أزرار ظاهرة:', JSON.stringify(btns));
await page.evaluate(()=>{const vis=x=>x.offsetParent!==null;
  const b=[...document.querySelectorAll('#app button')].filter(vis).find(x=>/خلصت|تم|انتهيت/.test((x.textContent||'').trim()));
  if(b)b.click();});
await sleep(900);
const st=await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
      const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0];
      return {canvas:!!(n&&n.querySelector('canvas')), locked:b?!!b.disabled:false};});
    if(st.canvas&&st.locked) return true;
    if(st.locked){ const sk=await page.evaluate(()=>{const vis=x=>x.offsetParent!==null;
        const b=[...document.querySelectorAll('#app button')].filter(vis).find(x=>/قلتها|تخطى|مش مسموح|بنكمّل/.test((x.textContent||'').trim()));
        if(b){b.click(); return 1;} return 0;}); if(!sk) return false; await sleep(1100); continue; }
    await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();}); await sleep(900);
  }
  return false;
};
/* الحالة الحقيقية للخطوة من الـwrapper مش من زرار: __done(__cur()) */
const nextD=()=>page.evaluate(()=>{const w=document.querySelector('.steps');
  if(w&&w.__done&&w.__cur) return !w.__done(w.__cur());   /* true = لسه مقفول */
  const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; return b?!!b.disabled:'none';});
await reach();
const box=await page.evaluate(()=>{const c=document.querySelector('.step-node canvas'); const r=c.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height};});
await page.mouse.move(box.x+8,box.y+box.h*0.5); await page.mouse.down();
for(let k=1;k<=12;k++){ await page.mouse.move(box.x+8+(box.w-16)*k/12, box.y+box.h*0.5); await sleep(18); }
await page.mouse.up(); await sleep(900);
const wrong=await nextD();
await page.screenshot({path:`/downloads/w-${IDX}-wrong.png`});
await reach();
const curBefore=await page.evaluate(()=>{const w=document.querySelector('.steps'); return w&&w.__cur?w.__cur():-1;});
const strokes=await page.evaluate(()=>{let cv=document.querySelector('.step-node canvas'),inst=null;
  for(let d=0;d<6&&cv;d++){ if(typeof cv.__pts==='function'){inst=cv;break;} cv=cv.parentElement; }
  if(!inst) return null; const out=[]; const n=inst.__count?inst.__count():2;
  for(let k=0;k<n;k++){const p=inst.__pts(k)||[]; if(p.length) out.push(p);} return out;});
if(strokes) for(const pts of strokes){ const p0=pts[0];
  await page.mouse.move(p0[0],p0[1]); await page.mouse.down(); await sleep(30);
  for(const p of pts.slice(1)){ await page.mouse.move(p[0],p[1]); await sleep(12); }
  await page.mouse.up(); await sleep(320); }
await sleep(800);
/* زرار «خلصت» جوّه كارت التتبع هو اللي بيقفل الخطوة — المسار لوحده بيوصل ١٠٠٪ */
const btns=await page.evaluate(()=>{const vis=x=>x.offsetParent!==null;
  return [...document.querySelectorAll('#app button')].filter(vis).map(x=>(x.textContent||'').trim().slice(0,16));});
console.log('  أزرار ظاهرة:', JSON.stringify(btns));
await page.evaluate(()=>{const vis=x=>x.offsetParent!==null;
  const b=[...document.querySelectorAll('#app button')].filter(vis).find(x=>/خلصت|تم|انتهيت/.test((x.textContent||'').trim()));
  if(b)b.click();});
await sleep(900);
const st=await page.evaluate(()=>{let cv=document.querySelector('.step-node canvas'),inst=null;
  for(let d=0;d<6&&cv;d++){ if(typeof cv.__state==='function'){inst=cv;break;} cv=cv.parentElement; }
  return inst&&inst.__state?inst.__state():null;});
const curAfter=await page.evaluate(()=>{const w=document.querySelector('.steps'); return w&&w.__cur?w.__cur():-1;});
const right=await nextD();
console.log('  __state بعد المسار الصح:', JSON.stringify(st));
await page.screenshot({path:`/downloads/w-${IDX}-right.png`});
console.log(`درس ${IDX}: سحبة غلط → ${wrong?'الخطوة لسه مقفولة ✓':'اتفتحت ✗'} · مسار صح → الخطوة ${curBefore}→${curAfter} ${curAfter>curBefore?'(اتقدّمت ✓)':'(مااتقدّمتش ✗)'}`);
await br.close(); srv.kill();
