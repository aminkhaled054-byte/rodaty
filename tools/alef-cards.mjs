import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8969, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3200);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(900);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(3000);
const dotNow=()=>page.evaluate(()=>{const d=document.querySelector('.step-dot.is-on'); return d?+d.dataset.step:null;});
const info=()=>page.evaluate(()=>{
  const card=document.querySelector('.step-card');
  const t=document.querySelector('.step-card .step-h, .step-card h2, .step-card .step-title');
  const cv=document.querySelector('.tp-canvas')||document.querySelector('.gt-canvas');
  const mode=document.querySelector('.write-mode');
  const next=[...document.querySelectorAll('button')].find(b=>/التالي/.test(b.textContent||'')&&b.offsetParent);
  const r=cv?cv.getBoundingClientRect():null;
  return {dot:(document.querySelector('.step-dot.is-on')||{}).dataset?.step||null,
    title:t?t.textContent.trim():(card?card.innerText.replace(/\s+/g,' ').slice(0,40):null),
    cv:r?[Math.round(r.width),Math.round(r.height)]:null, modeBtn:!!(mode&&getComputedStyle(mode).display!=='none'),
    nextTop:next?Math.round(next.getBoundingClientRect().top):null,
    bodyBottom:card?Math.round(card.getBoundingClientRect().bottom):null};
});
async function dragOnCanvas(){
  const box=await page.evaluate(()=>{const cv=document.querySelector('.tp-canvas')||document.querySelector('.gt-canvas'); if(!cv)return null; const r=cv.getBoundingClientRect(); return {x:r.left,y:r.top,w:r.width,h:r.height};});
  if(!box) return false;
  const x0=box.x+box.w*0.5, y0=box.y+box.h*0.25, y1=box.y+box.h*0.85;
  await page.mouse.move(x0,y0); await page.mouse.down();
  for(let i=1;i<=24;i++){ await page.mouse.move(x0+Math.sin(i/3)*6, y0+(y1-y0)*i/24); await sleep(18); }
  await page.mouse.up(); await sleep(700);
  return true;
}
async function advance(target){
  for(let attempt=0;attempt<4;attempt++){
    await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b)b.click();});
    for(let w=0;w<12;w++){ await sleep(300); if(await dotNow()===target) return true; }
    /* ما اتحركش: جرّب «قلتها ✓» أو ارسم سحب على الكانفس */
    const said=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/قلتها/.test(x.textContent||'')&&x.offsetParent); if(b){b.click(); return true;} return false;});
    if(!said) await dragOnCanvas();
    else await sleep(900);
    /* خطوة لعبة: دوس على الخيار اللي فيه حرف الدرس */
    await page.evaluate(()=>{
      const els=[...document.querySelectorAll('button, .opt, .choice, [data-opt]')].filter(e=>e.offsetParent);
      const hit=els.find(e=>/أ/.test((e.textContent||'').trim()));
      if(hit) hit.click();
    });
    await sleep(900);
  }
  return false;
}
const out=[];
for(let step=1; step<=5; step++){
  const st=await info();
  await page.screenshot({path:`test-artifacts/alef-card-${step}.png`});
  out.push({step, ...st});
  console.log('CARD'+step+' '+JSON.stringify(st));
  if(step<5){ const ok=await advance(step+1); if(!ok){ console.log('STUCK at '+step); break; } await sleep(1200); }
}
console.log(JSON.stringify(out));
await browser.close(); srv.kill();
