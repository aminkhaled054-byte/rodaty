import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9283, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
const errs=[]; page.on('pageerror',e=>errs.push(String(e).slice(0,120)));
await page.goto(B+'/index.html#/dars/kg1-ar-numbers/2',{waitUntil:'domcontentloaded'}); await sleep(5000);
const state = () => page.evaluate(()=>{
  const d=document.querySelector('.step-dot.is-on');
  const t=document.querySelector('.steps-title, .dars-step-title, h1');
  return { dot: d?d.getAttribute('data-step'):null, hash:location.hash,
    title:(document.body.innerText||'').split('\n').slice(0,3).join(' | '),
    canvas: !!document.querySelector('.tp-canvas'),
    next: (function(){ const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')); return b?{lock:b.disabled||b.className.indexOf('lock')>=0, txt:(b.textContent||'').trim()}:null; })() };
});
console.log('START ' + JSON.stringify(await state()));
for (let i=0;i<9;i++){
  const st = await state();
  console.log('STEP' + i + ' ' + JSON.stringify(st));
  if (st.canvas) {
    const box = await page.evaluate(()=>{ const c=document.querySelector('.tp-canvas'); if(!c) return null; const r=c.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; });
    if (box) {
      const x0=box.x+box.w*0.25, x1=box.x+box.w*0.75, y0=box.y+box.h*0.2, y1=box.y+box.h*0.8;
      await page.mouse.move(x0,y0); await page.mouse.down();
      for (let k=0;k<=20;k++){ const yy=y0+(y1-y0)*k/20; await page.mouse.move(x0,yy); await page.mouse.move(x1,yy); await sleep(12); }
      await page.mouse.up(); await sleep(1500);
      console.log('AFTER_DRAW ' + JSON.stringify(await state()));
      await sleep(1200);
      console.log('AFTER_DRAW2 ' + JSON.stringify(await state()));
      await page.screenshot({path:'/downloads/tour/num3-board.png'});
    }
    break;
  }
  const clicked = await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(!b) return 'none'; b.click(); return b.className; });
  await sleep(1800);
  console.log('CLICK' + i + ' ' + clicked + ' → ' + JSON.stringify(await state()));
}
console.log('ERRS ' + JSON.stringify(errs.slice(0,3)));
await br.close(); srv.kill();
