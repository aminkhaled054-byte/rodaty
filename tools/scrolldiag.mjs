import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9305'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9305/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(2000);
await p.evaluate(()=>{ location.hash='#/ar'; }); await sleep(2500);
const d=await p.evaluate(()=>{
  const cells=[...document.querySelectorAll('#app .cell')]; const last=cells[cells.length-1];
  const out=[]; let n=last;
  while(n && n!==document.documentElement){ const cs=getComputedStyle(n);
    out.push({el:(n.id?'#'+n.id:'')+(n.className?'.'+String(n.className).split(' ')[0]:''), sh:n.scrollHeight, ch:n.clientHeight, oy:cs.overflowY, ox:cs.overflowX, h:cs.height, pos:cs.position});
    n=n.parentElement; }
  out.push({el:'html', sh:document.documentElement.scrollHeight, ch:document.documentElement.clientHeight, oy:getComputedStyle(document.documentElement).overflowY, bh:document.body.scrollHeight, bo:getComputedStyle(document.body).overflowY, bminh:getComputedStyle(document.body).minHeight, bpad:getComputedStyle(document.body).paddingBottom});
  return out;
});
console.log(JSON.stringify(d).slice(0,1400));
await br.close(); srv.kill();
