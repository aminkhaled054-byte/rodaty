import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8975, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3200);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(900);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
/* العناصر اللي في منطقة المربع الأبيض تحت المايك */
const box=await page.evaluate(()=>{
  const out=[];
  [ [180,485],[180,470],[180,500],[180,450] ].forEach(([x,y])=>{
    document.elementsFromPoint(x,y).slice(0,4).forEach(e=>{
      const r=e.getBoundingClientRect();
      out.push({at:[x,y],tag:e.tagName,cls:String(e.className).slice(0,36),txt:(e.textContent||'').trim().slice(0,8),box:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)],bg:getComputedStyle(e).backgroundColor});
    });
  });
  return out;
});
console.log('BOX '+JSON.stringify(box.slice(0,10)));
const dotNow=()=>page.evaluate(()=>{const d=document.querySelector('.step-dot.is-on'); return d?+d.dataset.step:null;});
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b)b.click();});
await sleep(2600);
const res=await page.evaluate(async ()=>{
  const host=[...document.querySelectorAll('*')].find(e=>e.__pts&&e.__count);
  if(!host) return 'no-host';
  const cv=host.querySelector('canvas')||host;
  const n=host.__count(); const out=[];
  function pe(type,x,y){ return new PointerEvent(type,{bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,pointerId:1,pointerType:'touch',isPrimary:true,buttons:1,pressure:0.5}); }
  for(let k=0;k<n;k++){
    const pts=host.__pts(k);
    cv.dispatchEvent(pe('pointerdown',pts[0][0],pts[0][1]));
    for(let i=1;i<pts.length;i++){ cv.dispatchEvent(pe('pointermove',pts[i][0],pts[i][1])); await new Promise(r=>setTimeout(r,16)); }
    cv.dispatchEvent(pe('pointerup',pts[pts.length-1][0],pts[pts.length-1][1]));
    await new Promise(r=>setTimeout(r,300));
    out.push(host.__state());
  }
  return out;
});
console.log('RES '+JSON.stringify(res));
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b)b.click();});
await sleep(2800);
console.log('DOT '+await dotNow());
await page.screenshot({path:'test-artifacts/alef-card-4.png'});
/* تشخيص الخط: نشيل SVG ونرجّع النص بوزن ٤٠٠ بدون bold صناعي */
const diag=await page.evaluate(()=>{
  const bs=[...document.querySelectorAll('.balloon')];
  const out={cp:[...('أ')].map(c=>c.codePointAt(0).toString(16)), balloons:bs.length};
  bs.forEach(b=>{
    const svg=b.querySelector('svg'); const txt=(b.textContent||'').trim();
    if(svg) svg.remove();
    b.textContent = txt || 'أ';
    b.style.setProperty('font-weight','400','important');
    b.style.setProperty('font-synthesis','none','important');
    b.style.setProperty('text-rendering','geometricPrecision','important');
    b.style.setProperty('font-family','"Noto Naskh Arabic","Amiri",serif','important');
    b.style.setProperty('font-size','96px','important');
  });
  return out;
});
console.log('DIAG '+JSON.stringify(diag));
await sleep(600);
await page.screenshot({path:'test-artifacts/alef-card-4-font.png'});
/* لقطة مقرّبة لزر «اسمع تاني» في خطوة ٢ */
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/من الأول/.test(x.textContent||'')&&x.offsetParent); if(b)b.click();});
await sleep(2200);
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b)b.click();});
await sleep(2600);
const clip=await page.evaluate(()=>{const b=document.querySelector('.say-again'); if(!b)return null; const r=b.getBoundingClientRect(); return {x:Math.max(0,r.left-6),y:Math.max(0,r.top-6),width:Math.min(360,r.width+12),height:r.height+12};});
if(clip){ await page.screenshot({path:'test-artifacts/step2-sayagain.png', clip}); }
console.log('CLIP '+JSON.stringify(clip));
/* خطوة ٤: العب اللعبتين — دوس على البالون اللي نصّه حرف الدرس بالظبط */
for (let round = 0; round < 14; round++) {
  const picked = await page.evaluate(() => {
    const inField = [...document.querySelectorAll('.balloon-field .balloon')].filter(e => e.offsetParent);
    const pool = inField.length ? inField : [...document.querySelectorAll('button')].filter(e => e.offsetParent);
    const hit = pool.find(e => (e.textContent || '').trim() === 'أ');
    if (hit) { hit.click(); return (hit.textContent || '').trim(); }
    return null;
  });
  if (!picked) { await sleep(1200); }
  await sleep(1400);
}
console.log('GAME done');
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b)b.click();});
await sleep(3000);
console.log('DOT2 '+await dotNow());
await page.screenshot({path:'test-artifacts/alef-card-5.png'});
await browser.close(); srv.kill();
