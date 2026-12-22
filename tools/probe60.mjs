import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9525'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9525/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1600);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/test/kg1-ar-let-01';}); await sleep(2500);
const d=await p.evaluate(()=>{
  const bank=(window.Tests&&Tests.byLesson)?Tests.byLesson('kg1-ar-let-01'):[];
  return {n:bank.length, first:bank.map(q=>({p:(q.prompt||'').slice(0,40), ans:q.answer, opts:(q.options||[]).length, t:q.type||''})).slice(0,8),
    html:(document.querySelector('.ts-cel')||document.querySelector('.screen')||document.body).innerHTML.slice(0,700)};
});
console.log('BANK',JSON.stringify(d.n),JSON.stringify(d.first));
console.log('HTML',d.html.replace(/\s+/g,' ').slice(0,600));
await br.close(); srv.kill();
