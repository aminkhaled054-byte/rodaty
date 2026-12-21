import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9359'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(600);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,hasTouch:true,isMobile:true});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9359/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(900);
for (const i of [29]) {
  await p.evaluate(k=>{ location.hash='#/dars/kg1-ar-letters/'+k; }, i); await sleep(2200);
  console.log(await p.evaluate(()=>{
    const cards=[...document.querySelectorAll('.step-card')].map(x=>(x.className||'')+' | '+(x.textContent||'').replace(/\s+/g,' ').slice(0,50));
    return JSON.stringify({n:cards.length, cards:cards.slice(0,6), body:document.body.textContent.replace(/\s+/g,' ').slice(0,160)});
  }));
  await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
  for(let k=0;k<2;k++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(900); }
  await sleep(1200);
  console.log(await p.evaluate(()=>{ const c=document.querySelector('.steps'); return (c?c.textContent:'').replace(/\s+/g,' ').slice(0,200); }));
}
await br.close(); srv.kill();
