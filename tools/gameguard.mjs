import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9212, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(1200);
await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); });
await page.goto(B+'/index.html?t='+Date.now()+'#/home',{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(2200);
const out = await page.evaluate(()=>{
  const rows=[];
  const test=(hash,label,n)=>{
    try{history.replaceState(null,'',hash);}catch(e){}
    const s0=App.state.stars||0;
    let first=0; for(let i=0;i<n;i++){ if(window.starAllow()){ App.addStars(1); first++; } }
    let rep=0; for(let i=0;i<n;i++){ if(window.starAllow()){ App.addStars(1); rep++; } }
    rows.push({label, firstTime:first, replay:rep});
  };
  test('#/game/arq-order','لعبة ترتيب',3);
  test('#/game/arq-match','لعبة تانية',3);
  test('#/revision/quran','مراجعة',3);
  return {scope:childScope(), rows, keys:Object.keys(localStorage).filter(k=>k.startsWith('rodaty_lstar_'))};
});
console.log(JSON.stringify(out,null,1));
await br.close(); srv.kill();
