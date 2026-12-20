import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9207, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(1200);
await page.waitForFunction(()=>window.App&&window.App.state,{timeout:15000}).catch(()=>{});
await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); });
await page.goto(B+'/index.html?t='+Date.now()+'#/dars/pre-numbers/2',{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(2500);
const clickText = async (re) => page.evaluate((src)=>{
  const rx=new RegExp(src);
  const els=[...document.querySelectorAll('button,a,[role=button]')].filter(e=>e.offsetParent!==null&&rx.test((e.textContent||'').trim()));
  if(!els.length) return false; els[0].click(); return (els[0].textContent||'').trim().slice(0,20);
}, re.source||re);
for (let i=0;i<12;i++){
  const st = await page.evaluate(()=>({
    step: (document.querySelector('.steps-dots .on, .dots .on, [aria-current=step]')||{}).textContent||'',
    title: (document.querySelector('.lesson-h, .ls-title, h2')||{}).textContent||'',
    canvas: (()=>{const c=document.querySelector('.gt-canvas, .pp-cv'); if(!c) return null; const r=c.getBoundingClientRect(); return [Math.round(r.width),Math.round(r.height)];})(),
    tp: typeof window.__tp,
    next: !!document.querySelector('button.btn.sun.wide.steps-next')
  }));
  console.log(i, JSON.stringify(st));
  if (st.canvas && st.canvas[0]>100) {
    const box = await page.evaluate(()=>{const c=document.querySelector('.gt-canvas, .pp-cv'); const r=c.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height};});
    for(let k=0;k<40;k++){
      const fx=0.15+0.7*Math.random(), fy=0.15+0.7*Math.random();
      await page.mouse.move(box.x+box.w*fx, box.y+box.h*fy);
      await page.mouse.down(); await page.mouse.move(box.x+box.w*(fx+0.02), box.y+box.h*(fy+0.02)); await page.mouse.up();
    }
    await sleep(600);
    console.log('  coverage', await page.evaluate(()=> (window.__tp && (window.__tp.coverage||window.__tp.cov)) || null));
  }
  const heard = await clickText(/دوس واسمع|اسمع/); if (heard) { console.log('  tap listen:', heard); await sleep(7500); }
  const said = await clickText(/قلتها/); if (said) { console.log('  tap said:', said); await sleep(400); }
  const nx = await page.evaluate(()=>{ const b=document.querySelector('button.btn.sun.wide.steps-next'); if(!b||b.disabled) return false; b.click(); return true; });
  console.log('  next:', nx);
  await sleep(1500);
}
const end = await page.evaluate(()=>({ hash: location.hash, scope: window.childScope? childScope():'?',
  keys: Object.keys(localStorage).filter(k=>k.startsWith('rodaty_stars')).map(k=>k+'='+localStorage.getItem(k)) }));
console.log(JSON.stringify(end,null,1));
await page.screenshot({path:'/downloads/finishlesson.png'});
await br.close(); srv.kill();
