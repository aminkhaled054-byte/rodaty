import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9107, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}}); await sleep(3000);
const info=await page.evaluate(()=>({hash:location.hash, cards:[...document.querySelectorAll('.step-card')].length, txt:(document.body.textContent||'').slice(0,80)}));
console.log('open', JSON.stringify(info));
// روح لخطوة الكتابة
for (let i=0;i<6;i++){
  const jumped=await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="5"]'); if(d){d.click(); return true;} return false;});
  if(jumped) break;
  await page.evaluate(()=>{const b=document.querySelector('.steps-foot .steps-next'); if(b&&!b.disabled)b.click();});
  await sleep(1500);
}
await sleep(2500);
const m=await page.evaluate(()=>{
  const cv=document.querySelector('.tp-canvas'), bd=document.querySelector('.tp-beads');
  const R=e=>{if(!e)return null; const b=e.getBoundingClientRect(); return {w:Math.round(b.width),h:Math.round(b.height)};};
  const note=[...document.querySelectorAll('.tp-note, .tp-title')].map(e=>e.textContent.trim()).slice(0,3);
  const box=document.querySelector('.tp-box'); const wrap=document.querySelector('.tp-wrap, .tracepad, .tp');
  const cs=e=>{if(!e)return null; const s=getComputedStyle(e); return {w:s.width,h:s.height,disp:s.display,pos:s.position,flex:s.flex};};
  const parent=cv?cv.parentElement:null;
  return {canvas:R(cv), beads:R(bd), note, cvW:cv?cv.width:null, cvH:cv?cv.height:null,
    box:R(box), boxCS:cs(box), parentCS:cs(parent), wrapCS:cs(wrap), stepCS:cs(cv?cv.closest('.step-card'):null)};
});
console.log('trace', JSON.stringify(m));
const cards=await page.evaluate(()=>[...document.querySelectorAll('.step-card')].map((c,i)=>{
  const cs=getComputedStyle(c);
  return {i, disp:cs.display, cls:c.className.slice(0,40), hasCanvas:!!c.querySelector('.tp-canvas'),
    txt:(c.textContent||'').replace(/\s+/g,' ').trim().slice(0,50)};
}));
console.log('cards', JSON.stringify(cards,null,0));
const dots=await page.evaluate(()=>[...document.querySelectorAll('.steps-dots > *, .step-dot')].map(d=>({cls:d.className, ds:d.getAttribute('data-step')})));
console.log('dots', JSON.stringify(dots));
await page.screenshot({path:'/tmp/numtrace.png'});
await br.close(); srv.kill();
