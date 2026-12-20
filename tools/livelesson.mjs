import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', URL='https://hamza.187-127-85-232.sslip.io/';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--ignore-certificate-errors']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true});
try{await page.goto(URL,{waitUntil:'domcontentloaded',timeout:30000});}catch(e){}
await sleep(3500);
try{await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});}catch(e){}
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}}); await sleep(2500);
const r=await page.evaluate(()=>{
  const q=s=>document.querySelectorAll(s).length;
  const txt=(document.body.innerText||'');
  return {ver:window.APP_VER, hash:location.hash, mainNodes:document.querySelectorAll('#app *').length, len:txt.length,
    steps:q('.step-card'), dots:q('.step-dots i, .dots i'), imgs:q('#app img'), txtSample:txt.replace(/\s+/g,' ').slice(0,180)};
});
console.log(JSON.stringify(r,null,1));
await page.screenshot({path:'/tmp/live-pre-letters-0.png'});
await br.close();
