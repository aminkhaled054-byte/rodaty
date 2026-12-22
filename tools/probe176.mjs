import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10033';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:1024,height:768});
await bootGuest(p,BASE); await sleep(1500);
const st=async()=>p.evaluate(()=>{
  const el=document.getElementById('star-count');
  let profs=[]; try{profs=(JSON.parse(localStorage.getItem('rodaty_v2')||'{}').profiles||[]).map(x=>({id:x.id,name:x.name,scope:x.scope,stars:x.stars}));}catch(e){}
  const keys=Object.keys(localStorage).filter(k=>/^rodaty_stars_/.test(k)).map(k=>[k,localStorage.getItem(k)]);
  return {name:(App.state||{}).name, scope:(window.childScope?childScope():null), sid:window.__sid||null,
    counter:el?el.textContent.trim():null, stars:App.state.stars, profiles:profs, starKeys:keys,
    total:localStorage.getItem('rodaty.stars.total')};
});
console.log('قبل:', JSON.stringify(await st()));
await p.evaluate(()=>{ App.addStars(2); });
await sleep(400);
console.log('بعد +٢:', JSON.stringify(await st()));
await p.reload({waitUntil:'domcontentloaded'}); await sleep(3000);
console.log('بعد reload:', JSON.stringify(await st()));
await p.evaluate(()=>{ location.hash='#/test/kg1-ar-let-01'; }); await sleep(2500);
console.log('داخل الاختبار:', JSON.stringify(await st()));
await br.close(); srv.kill();
