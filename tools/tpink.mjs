import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9127, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2,hasTouch:true,isMobile:true});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,150)));
page.on('console',m=>{const t=m.text(); if(/pad_done|tp_cover_fail|tp_begin/.test(t)) console.log('LOG',t);});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(400);}
await page.evaluate(()=>{try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
await sleep(3000);
// انتقل بالزرار لخطوة الكتابة زي الطفل
for(let i=0;i<6;i++){
  const moved=await page.evaluate(()=>{const n=document.querySelector('.steps-foot .steps-next, .steps-next'); if(n&&!n.disabled){n.click();return true;} return false;});
  if(!moved) break;
  await sleep(700);
  const at=await page.evaluate(()=>!!document.querySelector('.tp-canvas')&&document.querySelector('.tp-canvas').getBoundingClientRect().height>40);
  if(at) break;
}
await sleep(600);
const st=await page.evaluate(()=>{
  const cv=document.querySelector('.tp-canvas'), bd=document.querySelector('.tp-beads');
  const beads=document.querySelectorAll('.tp-guide-bead').length;
  const alpha=c=>{try{const x=c.getContext('2d'); const d=x.getImageData(0,0,c.width,c.height).data; let n=0; for(let i=3;i<d.length;i+=4) if(d[i]>10) n++; return n;}catch(e){return -1;}};
  const r=cv.getBoundingClientRect();
  return {cvW:cv.width, cvH:cv.height, rect:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)},
    beads, before:alpha(cv), beadsBefore:alpha(bd)};
});
console.log('BEFORE', JSON.stringify(st));
const r=st.rect;
await page.touchscreen.touchStart(r.x+r.w*0.35, r.y+r.h*0.3);
for(let i=0;i<40;i++){ await page.touchscreen.touchMove(r.x+r.w*(0.35+0.3*(i/40)), r.y+r.h*(0.3+0.5*(i/40))); await sleep(20); }
await page.touchscreen.touchEnd();
await sleep(600);
const after=await page.evaluate(()=>{
  const cv=document.querySelector('.tp-canvas'), bd=document.querySelector('.tp-beads');
  const alpha=c=>{try{const x=c.getContext('2d'); const d=x.getImageData(0,0,c.width,c.height).data; let n=0; for(let i=3;i<d.length;i+=4) if(d[i]>10) n++; return n;}catch(e){return -1;}};
  const n=document.querySelector('.steps-next');
  return {after:alpha(cv), beadsAfter:alpha(bd), nextDisabled:n?!!n.disabled:null, step:(document.body.innerText.match(/خطوة\s*\S+\s*\/\s*\S+/)||[''])[0]};
});
console.log('AFTER', JSON.stringify(after));
await page.screenshot({path:'/tmp/tpink.png'});
await br.close(); srv.kill();
