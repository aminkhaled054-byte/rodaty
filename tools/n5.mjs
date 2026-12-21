import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9360'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(600);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,hasTouch:true,isMobile:true});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9360/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(800);
const out=[];
for (const i of [28,29,30,31,32]) {
  await p.evaluate(k=>{ location.hash='#/dars/kg1-ar-letters/'+k; }, i); await sleep(1600);
  const r=await p.evaluate(()=>({n:document.querySelectorAll('.step-card').length, ls:(window.__lsKeys||[])[0]||''}));
  out.push(i+':'+r.n+':'+r.ls);
}
console.log('N5', out.join(' | '));
await br.close(); srv.kill();
