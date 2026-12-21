import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9334'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,hasTouch:true,isMobile:true});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9334/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4800);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1500);
await p.evaluate(()=>{ location.hash='#/dars/pre-letters/0'; }); await sleep(3200);
await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
for(let i=0;i<2;i++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(1200); }
const url=await p.evaluate(()=>{ const cv=document.querySelector('.gt-canvas'); return cv?cv.toDataURL('image/png'):null; });
if(url){ fs.writeFileSync('/downloads/tour/v648-canvas.png', Buffer.from(url.split(',')[1],'base64')); console.log('SAVED'); }
const pp=await p.evaluate(()=>{ const c=document.querySelector('.pp-cv'); if(!c) return null; const r=c.getBoundingClientRect(); return {w:r.width,h:r.height,vis:getComputedStyle(c).display, parent:c.parentElement.className, purl:c.toDataURL().slice(0,30)}; });
console.log('PP',JSON.stringify(pp));
await br.close(); srv.kill();
