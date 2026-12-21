import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9325, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:695,deviceScaleFactor:1});
await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await sleep(4200);
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b) b.click(); });
await sleep(2400);
await page.evaluate(()=>{ try{App.go('#/dars/pre-letters/0');}catch(e){location.hash='#/dars/pre-letters/0';} });
await sleep(3000);
// روح لآخر خطوة (اللعب)
const info = await page.evaluate(()=>{
  const w=document.querySelector('.steps');
  const n=w&&w.__len?w.__len():null;
  if(w&&w.__show&&n) w.__show(n-1);
  return {len:n};
});
await sleep(2500);
const before = await page.evaluate(()=>({hash:location.hash, dots:document.querySelectorAll('.step-dot').length, text:(document.body.innerText||'').replace(/\n+/g,' | ').slice(0,160)}));
// دوس أي «كمّل» في الأوفيرلاي أو خطوة التالي
const clicked = await page.evaluate(()=>{
  const b=[...document.querySelectorAll('button')].find(x=>/^كمّل$|كمّل ←|التالي ←/.test((x.textContent||'').trim()) && x.offsetParent!==null);
  if(b){ b.click(); return (b.textContent||'').trim(); } return null;
});
await sleep(3000);
const after = await page.evaluate(()=>({hash:location.hash, text:(document.body.innerText||'').replace(/\n+/g,' | ').slice(0,200)}));
console.log('FLOW '+JSON.stringify({info,before,clicked,after}).slice(0,600));
await page.screenshot({path:'/downloads/tour/after-lesson.png'});
await br.close(); srv.kill();
