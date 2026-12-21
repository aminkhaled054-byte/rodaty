import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', B='https://hamza.187-127-85-232.sslip.io';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(5200);
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(2400);
await page.evaluate(()=>{ try{App.go('#/test/pre-let-0');}catch(e){} }); await sleep(3000);
const r=await page.evaluate(()=>({
  btns:[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>({c:b.className,t:(b.textContent||'').trim().slice(0,14)})),
  prog:[...document.querySelectorAll('[class*=prog],[class*=count]')].map(e=>e.className+'='+(e.textContent||'').trim().slice(0,18)).slice(0,6)
}));
console.log(JSON.stringify(r).slice(0,900));
await br.close();
