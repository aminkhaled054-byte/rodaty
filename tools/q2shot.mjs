import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9363'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(600);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,hasTouch:true,isMobile:true});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9363/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(800);
await p.evaluate(()=>{ location.hash='#/test/kg1-ar-let-01'; }); await sleep(2200);
// اضغط الاختيار الصح في السؤال الأول (أَسَد) للانتقال للتاني
await p.evaluate(()=>{ const els=[...document.querySelectorAll('button,.opt,.choice')]; const t=els.find(x=>/أَسَد/.test(x.textContent||'')); if(t)t.click(); });
await sleep(2200);
const st=await p.evaluate(()=>{ const s=document.querySelector('.screen'); return (s?s.textContent:'').replace(/\s+/g,' ').slice(0,220); });
console.log('Q2', JSON.stringify(st));
await p.screenshot({path:'/downloads/tour/v705-q2.png'});
await br.close(); srv.kill();
