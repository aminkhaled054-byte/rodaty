import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const U='https://aminkhaled054-byte.github.io/rodaty/';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.goto(U+'?t='+Date.now(),{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(2500);
await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); });
await page.goto(U+'?t='+Date.now()+'#/home',{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(3000);
const out = await page.evaluate(()=>{
  const r={scope: window.childScope? childScope():'?', ver: window.APP_VER||'', modal: !!document.querySelector('.stu-ov')};
  const s0=App.state.stars||0;
  try{ App.addStars(1); }catch(e){}
  const s1=App.state.stars||0;
  const a=App.addProfile({name:'طفل جديد'});
  r.newChildStars = App.state.stars;
  r.firstStar = s1-s0;
  r.keys = Object.keys(localStorage).filter(k=>k.startsWith('rodaty_stars')||k.startsWith('rodaty_lstar'));
  return r;
});
console.log(JSON.stringify(out,null,1));
await br.close();
