import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for (const url of ['https://aminkhaled054-byte.github.io/rodaty/?nursery=HAMZA-2026&level=pre']) {
  const p=await br.newPage(); await p.setViewport({width:360,height:695});
  try { await p.goto(url,{waitUntil:'domcontentloaded',timeout:30000}); } catch(e){ console.log('GOTOERR '+e.message.slice(0,80)); }
  await sleep(6500);
  const st = await p.evaluate(()=>({
    hash: location.hash, url: location.href.slice(0,90),
    st: (window.App&&App.state)?{name:App.state.name,grade:App.state.grade,curLevel:App.state.curLevel}:null,
    hw: (function(){try{return localStorage.getItem('rodaty.hw.cfg');}catch(e){return null;}})(),
    text: (document.body.innerText||'').replace(/\n+/g,' | ').slice(0,220)
  }));
  console.log('PRE '+JSON.stringify(st));
  await p.screenshot({path:'/downloads/tour/pre-direct-link.png'});
  await p.close();
}
await br.close();
