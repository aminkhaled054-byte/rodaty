import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9211, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(1200);
await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); });
await page.goto(B+'/index.html?t='+Date.now()+'#/home',{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(2500);
const out = await page.evaluate(()=>{
  const rows=[];
  const test=(hash, label, n)=>{
    try{history.replaceState(null,'',hash);}catch(e){} window.__lsKeys=null;
    const s0=App.state.stars||0;
    for(let i=0;i<n;i++){ try{App.addStars(1);}catch(e){} }
    const first=(App.state.stars||0)-s0;
    const s1=App.state.stars||0;
    for(let i=0;i<n;i++){ try{App.addStars(1);}catch(e){} }
    rows.push({label, hash, firstTime:first, replay:(App.state.stars||0)-s1});
  };
  test('#/game/arq-order','لعبة ترتيب',3);
  test('#/game/arq-order','نفس اللعبة تاني',3);
  test('#/game/arq-match','لعبة تانية',3);
  test('#/revision/quran','مراجعة',3);
  test('#/letter/ب','شاشة حرف',3);
  test('#/dars/pre-numbers/4','درس (بدون __lsKeys)',3);
  return {scope:childScope(), rows, keys:Object.keys(localStorage).filter(k=>k.startsWith('rodaty_lstar_'))};
});
console.log(JSON.stringify(out,null,1));
await br.close(); srv.kill();
