import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9321'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9321/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1500);
// (٢) المايك: هل «ألف» بقت مقبولة لحرف «أ»؟
const mic=await p.evaluate(()=>{ try {
  return { v:Mic.variantsFor('أ'), m1:Mic.matches('ألف','أ'), m2:Mic.matches('الف','أ'), m3:Mic.matches('ألف','ا'), m4:Mic.matches('باء','أ'), m5:Mic.matches('قال ألف','أ') };
} catch(e){ return 'ERR '+e.message; } });
console.log('MIC '+JSON.stringify(mic).slice(0,300));
// (١) نهاية الدرس: ٣ خطوات → البطاقة الفاصلة
await p.evaluate(()=>{ try{App.go('#/dars/pre-letters/0');}catch(e){} }); await sleep(3600);
const len=await p.evaluate(()=>{ const w=document.querySelector('.steps'); return w&&w.__len?w.__len():0; });
for(let i=0;i<len;i++){
  await p.evaluate((i)=>{ const w=document.querySelector('.steps'); if(w&&w.__complete) w.__complete(i); }, i);
  await sleep(600);
  await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); });
  await sleep(1400);
}
await sleep(2200);
const end=await p.evaluate(()=>({hash:location.hash, text:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,120), hasTest:!!document.querySelector('.br-btn')}));
console.log('END '+JSON.stringify({len, ...end}).slice(0,320));
// نجمة/عدّاد
const st=await p.evaluate(()=>({stars:(window.App&&App.stars)?App.stars():null}));
console.log('STARS '+JSON.stringify(st));
await br.close(); srv.kill();
