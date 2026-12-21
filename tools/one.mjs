import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9344'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,hasTouch:true,isMobile:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,200)));
p.on('console',m=>{ if(m.type()==='error') console.log('CONSOLE',m.text().slice(0,200)); });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9344/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4500);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1300);
await p.evaluate(()=>{ location.hash='#/dars/pre-letters/0'; }); await sleep(3000);
await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
for(let i=0;i<2;i++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(1000); }
console.log('STATE', JSON.stringify(await p.evaluate(()=>({guide:(window.__guide||[]).length, comps:window.__comps||0, err:window.__buildErr||null, dots:(window.__GLYPHDOTS?1:0)}))));
await br.close(); srv.kill();
