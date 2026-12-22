import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9721'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,160)));
await p.goto('http://127.0.0.1:9721/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1400);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/bridge/kg1-ar-let-01';}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/العب اللعبة/.test(x.innerText||''));if(b)b.click();}); await sleep(3000);
const dump=async(tag)=>{const d=await p.evaluate(()=>({round:(document.body.innerText.match(/جولة\s*\S+\s*من\s*\S+/)||[''])[0], prompt:(document.querySelector('.prompt')||{}).textContent||'', tiles:[...document.querySelectorAll('.lg-tile, .tile, .opt')].map(t=>t.textContent.trim()).slice(0,6), btns:[...document.querySelectorAll('button')].map(b=>b.textContent.trim().slice(0,8)).slice(0,10)}));console.log(tag,JSON.stringify(d));return d;};
await dump('R0');
// دوس على كل عنصر قابل للدوس فيه الحرف الصح
const adv=await p.evaluate(()=>{
  const els=[...document.querySelectorAll('.lg-tile, .tile, .opt, button')];
  const t=els.find(e=>e.textContent.trim()==='أ');
  if(t){t.click();return 'clicked '+t.className}
  return 'no tile; classes='+els.map(e=>e.className).slice(0,6).join('|');
});
console.log('ADV',adv); await sleep(2500);
await dump('R1');
await br.close(); srv.kill();
