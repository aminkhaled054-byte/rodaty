import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9307'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9307/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1800);
await p.evaluate(()=>{ try{ App.state.grade='kg1'; App.state.curLevel='kg1'; }catch(e){} location.hash='#/ar'; });
await sleep(2600);
const r=await p.evaluate(()=>{
  const app=document.getElementById('app'); app.scrollTop=app.scrollHeight;
  const tabs=document.getElementById('tabs'); const cells=[...document.querySelectorAll('#app .cell')]; const last=cells[cells.length-1];
  return { title:(document.querySelector('#app .page-title')||{}).textContent||'', cells:cells.length,
    sections:[...document.querySelectorAll('#app .section-title')].map(x=>x.textContent.trim()),
    gap: Math.round(tabs.getBoundingClientRect().top - last.getBoundingClientRect().bottom), max: app.scrollHeight-app.clientHeight };
});
console.log('KG1 '+JSON.stringify(r).slice(0,300));
await p.screenshot({path:'/downloads/tour/letters-kg1.png'});
await br.close(); srv.kill();
