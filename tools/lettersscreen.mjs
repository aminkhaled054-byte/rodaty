import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9304'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9304/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4800);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(2200);
await p.evaluate(()=>{ try{App.go('#/ar');}catch(e){location.hash='#/ar';} }); await sleep(2800);
const r=await p.evaluate(()=>{
  const tag=document.getElementById('app-ver-tag');
  const tabs=document.getElementById('tabs');
  const cells=[...document.querySelectorAll('#app .cell')];
  const last=cells[cells.length-1];
  const title=(document.querySelector('#app .page-title')||{}).textContent||'';
  const subs=[...document.querySelectorAll('#app .sub')].map(x=>(x.textContent||'').trim()).slice(0,3);
  const sections=[...document.querySelectorAll('#app .section-title')].map(x=>(x.textContent||'').trim());
  var app=document.getElementById('app'); if(app) app.scrollTop = app.scrollHeight;
  return {tag: tag? (tag.textContent||'') : null, title, subs, sections, cells:cells.length,
    tabsTop: tabs? Math.round(tabs.getBoundingClientRect().top):null,
    lastBottom: last? Math.round(last.getBoundingClientRect().bottom):null,
    docH: document.documentElement.scrollHeight, cliH: document.documentElement.clientHeight,
    ver: (window.__verText?window.__verText():'')};
});
await sleep(500);
const after=await p.evaluate(()=>{ const tabs=document.getElementById('tabs'); const cells=[...document.querySelectorAll('#app .cell')]; const last=cells[cells.length-1]; const app=document.getElementById('app');
  return {tabsTop: tabs?Math.round(tabs.getBoundingClientRect().top):null, lastBottom: last?Math.round(last.getBoundingClientRect().bottom):null, gap: (tabs&&last)?Math.round(tabs.getBoundingClientRect().top-last.getBoundingClientRect().bottom):null, appScrollTop: app?Math.round(app.scrollTop):null, appMax: app?Math.round(app.scrollHeight-app.clientHeight):null}; });
console.log('LETTERS '+JSON.stringify({...r, after}).slice(0,600));
await p.screenshot({path:'/downloads/tour/letters-after.png'});
await br.close(); srv.kill();
