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
/* خطوة ٤ لعبة: دوس على الخيار الصح (حرف الدرس) */
const game=await page.evaluate(()=>{
  const els=[...document.querySelectorAll('button,.opt,.choice,[data-opt],.g-opt,.game-opt')].filter(e=>e.offsetParent);
  const hits=els.filter(e=>/أ/.test((e.textContent||'').trim()));
  const info={n:els.length, texts:els.map(e=>(e.textContent||'').trim().slice(0,12)).slice(0,8)};
  if(hits[0]){ hits[0].click(); info.clicked=(hits[0].textContent||'').trim().slice(0,12); }
  return info;
});
console.log('GAME '+JSON.stringify(game));
await sleep(2200);
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b)b.click();});
await sleep(3000);
console.log('DOT2 '+await dotNow());
await page.screenshot({path:'test-artifacts/alef-card-5.png'});
await browser.close(); srv.kill();
