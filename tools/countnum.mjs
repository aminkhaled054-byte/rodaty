import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9093, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/number/3')}catch(e){location.hash='#/number/3'}}); await sleep(2800);
// خطوة اللعب: نروح بالدوت مباشرة
const jumped=await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d){d.click(); return true;} return false;});
console.log('jumped', jumped);
await sleep(2600);
for (let i=0;i<3;i++){
  const done=await page.evaluate(()=>{
    const vis=e=>!!e&&e.offsetParent!==null;
    const cards=[...document.querySelectorAll('.step-card')].filter(vis);
    return cards.some(c=>/عُدّ واضغط/.test(c.textContent||''));
  });
  if(done) break;
  const nxt=await page.evaluate(()=>{const b=document.querySelector('.steps-foot .steps-next'); if(b && !b.disabled){b.click(); return 'next';} return 'locked';});
  if(nxt==='locked') break;
  await sleep(1600);
}
const m=await page.evaluate(()=>{
  const vis=e=>!!e&&e.offsetParent!==null;
  const card=[...document.querySelectorAll('.step-card')].filter(vis).find(c=>/عُدّ واضغط/.test(c.textContent||'')) || [...document.querySelectorAll('.step-card')].filter(vis)[0];
  const R=e=>{if(!e) return null; const b=e.getBoundingClientRect(); const cs=getComputedStyle(e); return {t:Math.round(b.top),b:Math.round(b.bottom),h:Math.round(b.height),w:Math.round(b.width),disp:cs.display,ov:cs.overflow};};
  const row=document.querySelector('.count-row') || document.querySelector('.prompt > div');
  const opts=document.querySelector('.opts');
  const opt=document.querySelector('.opt');
  const next=document.querySelector('.steps-foot .steps-next');
  const tabs=document.querySelector('#tabs');
  const cardR=R(card);
  let covered=null;
  if(opts){ const b=opts.getBoundingClientRect(); const cx=Math.round(b.left+b.width/2), cy=Math.round(b.top+b.height/2); const el=document.elementFromPoint(cx,cy); covered=el?(el.className||el.tagName):null; }
  return {card:cardR, row:R(row), opts:R(opts), opt:R(opt), next:R(next), tabs:R(tabs), coveredBy:covered,
    cardText:(card?card.textContent:'').replace(/\s+/g,' ').trim().slice(0,80)};
});
console.log(JSON.stringify(m,null,1));
await page.screenshot({path:'/tmp/countnum.png'});
await br.close(); srv.kill();
