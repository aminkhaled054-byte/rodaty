import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const LIVE='https://hamza.187-127-85-232.sslip.io';
const LOCAL='http://127.0.0.1:9301';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9301'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
async function probe(base,label){
  const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
  await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
  await page.goto(base+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
  await sleep(5000);
  await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); });
  await sleep(2200);
  await page.evaluate(()=>{ try{App.go('#/dars/pre-letters/0');}catch(e){} });
  await sleep(3200);
  const r = await page.evaluate(()=>{
    const w=document.querySelector('.steps');
    const dots=[...document.querySelectorAll('.steps .step-dot, .steps-bar .step-dot')].length;
    const hdr=(document.querySelector('.steps-lbl, .steps .stp-n')||{}).textContent||'';
    const nodes=[...document.querySelectorAll('.step-node')];
    const names=nodes.map(n=>{ const h=n.querySelector('.step-h'); return h?(h.textContent||'').trim():((n.dataset&&n.dataset.todo)||'?'); });
    return { len: w&&w.__len?w.__len():null, dots, hdr:hdr.replace(/\s+/g,' ').trim(), names,
      playInSteps: nodes.some(n=>n.querySelector&&n.querySelector('.play-seq')),
      overlays: document.querySelectorAll('.cel-overlay').length };
  });
  console.log(label+' '+JSON.stringify(r));
  await page.close();
}
await probe(LOCAL,'LOCAL');
await probe(LIVE,'LIVE');
await br.close(); srv.kill();
