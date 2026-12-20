import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9010, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="5"]'); if(d)d.click();});
await sleep(2400);
const m=await page.evaluate(()=>{
  const r=e=>{const b=e.getBoundingClientRect();return {y:Math.round(b.y),h:Math.round(b.height),w:Math.round(b.width),bottom:Math.round(b.bottom)};};
  const card=[...document.querySelectorAll('.step-card')].filter(x=>x.offsetParent)[0];
  const os=[...document.querySelectorAll('.quiz-o')].filter(x=>x.offsetParent);
  const body=document.querySelector('.steps-body');
  const next=[...document.querySelectorAll('.steps-next')].filter(x=>x.offsetParent)[0];
  return {
    head:(card.querySelector('.step-h')||{}).textContent, sub:(card.querySelector('.test-sub')||{}).textContent,
    card:r(card), body:r(body),
    opts:os.map(o=>({t:o.textContent.trim(),h:Math.round(o.getBoundingClientRect().height),w:Math.round(o.getBoundingClientRect().width),bg:getComputedStyle(o).backgroundColor})),
    gaps: os.length>1?Math.round(os[1].getBoundingClientRect().top-os[0].getBoundingClientRect().bottom):null,
    dead: os.length?Math.round(body.getBoundingClientRect().bottom-os[os.length-1].getBoundingClientRect().bottom):null,
    lastCardBottom: os.length?Math.round(os[os.length-1].getBoundingClientRect().bottom):null,
    footerTop: (()=>{const f=[...document.querySelectorAll('.steps-next')].filter(x=>x.offsetParent)[0]; return f?Math.round(f.getBoundingClientRect().top):null;})(),
    gapToFooter: (()=>{const f=[...document.querySelectorAll('.steps-next')].filter(x=>x.offsetParent)[0]; if(!f||!os.length)return null; return Math.round(f.getBoundingClientRect().top-os[os.length-1].getBoundingClientRect().bottom);})(),
    glyph:(()=>{const g=document.querySelector('.quiz-glyph'); if(!g)return null; const r=g.getBoundingClientRect(); return {t:g.textContent.trim(),w:Math.round(r.width),h:Math.round(r.height),disp:getComputedStyle(g).display,color:getComputedStyle(g).color};})(),
    nextTxt: next?next.textContent.trim():null, nextBg: next?getComputedStyle(next).backgroundColor:null, nextDisabled: next?next.disabled:null
  };
});
console.log(JSON.stringify(m,null,1));
await page.screenshot({path:'test-artifacts/step5-new-360x745.png'});
await br.close(); srv.kill();
