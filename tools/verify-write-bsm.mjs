/* قياس كتابة ب/س/م: مسار صحيح (__pts) لازم يفتح «التالي»، وسحبة غلط (خط أفقي
   بره الحبر) لازم ما تفتحوش. node tools/verify-write-bsm.mjs */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9433, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:791});
const boot=async()=>{
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4200);
  for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;});}catch(e){} if(!c)break; await sleep(500);}
};
const nextState=()=>page.evaluate(()=>{const vis=x=>x.offsetParent!==null;
  const b=([...document.querySelectorAll('.steps-next')].filter(vis)[0])||([...document.querySelectorAll('#app button')].filter(vis).find(x=>/التالي|كمّل/.test((x.textContent||'').trim())));
  return b?{d:!!b.disabled,t:(b.textContent||'').trim().slice(0,14)}:{none:1};});
for (const idx of [1,4,2]) {   // ب · س · م حسب ترتيب دروس KG1
  await boot();
  await page.evaluate(i=>{location.hash='#/dars/kg1-ar-letters/'+i;},idx); await sleep(3000);
  // نوصل لخطوة الكتابة: ندوّر على كانفس التتبع
  let found=false;
  for(let s=0;s<9 && !found;s++){
    const st=await page.evaluate(()=>{
      const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
      const vis=x=>x.offsetParent!==null;
      const b=([...document.querySelectorAll('.steps-next')].filter(vis)[0]);
      return {canvas: !!(n&&n.querySelector('canvas')), locked: b?!!b.disabled:false};});
    if(st.canvas && st.locked){ found=true; break; }
    if(st.locked){
      /* خطوة مايك أو لعبة: بنجرّب «قلتها/تخطى» عشان نكمل للمسار */
      const skipped=await page.evaluate(()=>{const vis=x=>x.offsetParent!==null;
        const b=[...document.querySelectorAll('#app button')].filter(vis).find(x=>/قلتها|تخطى|مش مسموح|بنكمّل/.test((x.textContent||'').trim()));
        if(b){b.click(); return (b.textContent||'').trim().slice(0,14);} return '';});
      if(!skipped) break;
      await sleep(1100); continue;
    }
    await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();}); await sleep(900);
  }
  const letter=await page.evaluate(()=>{const h=[...document.querySelectorAll('.step-node .step-h')].filter(e=>e.offsetParent!==null)[0]; return h?h.textContent.trim().slice(0,20):'—';});
  if(!found){ console.log('درس',idx,'— الكانفس مش موجود |',letter); continue; }
  // (١) سحبة غلط: خط أفقي في نص الكانفس
  const box=await page.evaluate(()=>{const c=document.querySelector('.step-node canvas'); const r=c.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height};});
  const before=await nextState();
  await page.mouse.move(box.x+8, box.y+box.h*0.5); await page.mouse.down();
  for(let k=1;k<=10;k++){ await page.mouse.move(box.x+8+(box.w-16)*k/10, box.y+box.h*0.5); await sleep(20); }
  await page.mouse.up(); await sleep(700);
  const afterWrong=await nextState();
  // (٢) المسار الصح من __pts
  const strokes=await page.evaluate(()=>{let cv=document.querySelector('.step-node canvas'),inst=null;
    for(let d=0;d<6&&cv;d++){ if(typeof cv.__pts==='function'){inst=cv;break;} cv=cv.parentElement; }
    if(!inst) return null;
    const out=[]; const n=inst.__count?inst.__count():2;
    for(let k=0;k<n;k++){const p=inst.__pts(k)||[]; if(p.length) out.push(p);} return out;});
  let afterRight=null;
  if(strokes&&strokes.length){
    for(const pts of strokes){ const p0=pts[0];
      await page.mouse.move(p0[0],p0[1]); await page.mouse.down(); await sleep(30);
      for(const p of pts.slice(1)){ await page.mouse.move(p[0],p[1]); await sleep(12); }
      await page.mouse.up(); await sleep(300); }
    await sleep(600);
    afterRight=await nextState();
  }
  const shot='/downloads/write-'+idx+'.png';
  await page.screenshot({path:shot});
  console.log(`درس ${idx} (${letter}) · قبل:${before.d?'مقفول':'مفتوح'} · بعد السحبة الغلط:${afterWrong.d?'مقفول ✓':'مفتوح ✗'} · بعد المسار الصح:${afterRight?(afterRight.d?'مقفول ✗':'مفتوح ✓'):'مفيش __pts'}`);
}
await br.close(); srv.kill();
