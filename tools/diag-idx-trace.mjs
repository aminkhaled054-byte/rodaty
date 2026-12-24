import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9443, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:791});
const IDX=+(process.argv[2]||6), STROKE=+(process.argv[3]||1);
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3800);
for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;});}catch(e){} if(!c)break; await sleep(500);}
await page.evaluate(i=>{location.hash='#/dars/kg1-ar-letters/'+i;},IDX); await sleep(2600);
for(let s=0;s<9;s++){
  const st=await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
    const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0];
    return {canvas:!!(n&&n.querySelector('canvas')), locked:b?!!b.disabled:false};});
  if(st.canvas&&st.locked) break;
  if(st.locked){ const sk=await page.evaluate(()=>{const vis=x=>x.offsetParent!==null;
      const b=[...document.querySelectorAll('#app button')].filter(vis).find(x=>/قلتها|تخطى|مش مسموح|بنكمّل/.test((x.textContent||'').trim()));
      if(b){b.click(); return 1;} return 0;}); if(!sk) break; await sleep(1000); continue; }
  await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();}); await sleep(800);
}
// ارسم الشوط المطلوب فقط وسجّل idx بعد كل خطوة
const pts=await page.evaluate(k=>{let cv=document.querySelector('.step-node canvas'),inst=null;
  for(let d=0;d<6&&cv;d++){ if(typeof cv.__pts==='function'){inst=cv;break;} cv=cv.parentElement; }
  return inst?inst.__pts(k):null;},STROKE);
const state=()=>page.evaluate(()=>{let cv=document.querySelector('.step-node canvas'),inst=null;
  for(let d=0;d<6&&cv;d++){ if(typeof cv.__guide==='function'){inst=cv;break;} cv=cv.parentElement; }
  return inst&&inst.__guide?inst.__guide():null;});
console.log('نقاط الشوط',STROKE,':',pts.length,'· البداية:',JSON.stringify(await state()));
const ptsNow=()=>page.evaluate(k=>{let cv=document.querySelector('.step-node canvas'),inst=null;
  for(let d=0;d<6&&cv;d++){ if(typeof cv.__pts==='function'){inst=cv;break;} cv=cv.parentElement; }
  return inst?inst.__pts(k):null;},STROKE);
const snap=async(tag)=>{const q=await ptsNow(); console.log(tag,'أول ٣ نقط:',JSON.stringify(q.slice(0,3).map(p=>[Math.round(p[0]),Math.round(p[1])])),'· آخر نقطة:',JSON.stringify(q.slice(-1).map(p=>[Math.round(p[0]),Math.round(p[1])])));};
await snap('قبل');
const p0=pts[0]; await page.mouse.move(p0[0],p0[1]); await page.mouse.down(); await sleep(60);
const seq=[];
let n=0; for(const p of pts.slice(1)){ await page.mouse.move(p[0],p[1]); await sleep(45); const s2=await state(); seq.push(s2?(s2.gIdx+'/'+s2.len+(s2.grab?'g':'-')):'?'); n++; if(n===4) await snap('بعد ٤ حركات'); }
await snap('بعد الرسم');
await page.mouse.up(); await sleep(500);
console.log('تتابع idx:', seq.join(' '));
console.log('النهاية:', JSON.stringify(await state()));
await br.close(); srv.kill();
