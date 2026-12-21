import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const B='https://aminkhaled054-byte.github.io/rodaty';
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:695,deviceScaleFactor:1});
await page.goto(B+'/index.html?kid=CH-A4M2ES&t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(7000);
const st = await page.evaluate(()=>({
  hash: location.hash,
  st: (window.App&&App.state)?{name:App.state.name,grade:App.state.grade,curLevel:App.state.curLevel}:null,
  text:(document.body.innerText||'').replace(/\n+/g,' | ').slice(0,260)
}));
await page.screenshot({path:'/downloads/tour/live-kid-pre-login.png'});
console.log('LIVEKID '+JSON.stringify(st));
await br.close();
