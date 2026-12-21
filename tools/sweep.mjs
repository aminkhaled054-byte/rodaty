import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const B='https://hamza.187-127-85-232.sslip.io';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await sleep(5000);
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b) b.click(); });
await sleep(2500);
await page.evaluate(()=>{ try{App.go('#/dars/pre-letters/0');}catch(e){} });
await sleep(3000);
await page.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__show) w.__show(3); });
await sleep(1500);
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/العب الأول/.test(x.textContent||'')); if(b)b.click(); });
await sleep(3000);
const box = await page.evaluate(()=>{ const c=document.querySelector('canvas'); if(!c) return null; const r=c.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; });
console.log('CANVAS '+JSON.stringify(box));
let done=false;
for (let pass=0; pass<6 && !done; pass++){
  for (let gy=0.25; gy<=0.8 && !done; gy+=0.18){
    for (let gx=0.15; gx<=0.85 && !done; gx+=0.14){
      await page.mouse.click(Math.round(box.x+box.w*gx), Math.round(box.y+box.h*gy));
      await sleep(420);
      const s = await page.evaluate(()=>({h:location.hash, t:(document.body.innerText||'').replace(/\n+/g,' | ').slice(0,140)}));
      if (s.h.indexOf('/bridge/')>=0){ console.log('BRIDGE '+s.h); done=true; break; }
      if (/لعبة 2 من 2|خلصت الألعاب/.test(s.t)) { console.log('ADV '+s.t.slice(0,90)); }
    }
  }
}
const fin = await page.evaluate(()=>({h:location.hash, t:(document.body.innerText||'').replace(/\n+/g,' | ').slice(0,200)}));
console.log('FINAL '+JSON.stringify(fin).slice(0,320));
await page.screenshot({path:'/downloads/tour/sweep-end.png'});
await br.close();
