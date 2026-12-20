import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', URL='https://hamza.187-127-85-232.sslip.io/';
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--ignore-certificate-errors']});
const page=await br.newPage();
const errs=[], cons=[];
page.on('pageerror', e=>errs.push('PAGEERROR: '+e.message));
page.on('console', m=>{ if(m.type()==='error') cons.push('CONSOLE: '+m.text().slice(0,300)); });
page.on('requestfailed', r=>cons.push('REQFAIL: '+r.url().slice(-40)+' '+ (r.failure()||{}).errorText));
try{ await page.goto(URL,{waitUntil:'domcontentloaded',timeout:30000}); }catch(e){ console.log('goto',e.message.slice(0,80)); }
await new Promise(r=>setTimeout(r,6000));
const info=await page.evaluate(()=>({ver:window.APP_VER||null, len:(document.body.innerText||'').length, ic:typeof window.Ic, icOnTab:[...document.querySelectorAll('#tabs a .t-emoji')].map(e=>e.querySelector('svg')?'svg':'emoji'), scr:(document.querySelector('#app')||{}).innerHTML?document.querySelector('#app').innerHTML.length:0, hash:location.hash}));
console.log(JSON.stringify({info, errs:errs.slice(0,6), cons:cons.slice(0,8)},null,1));
await br.close();
