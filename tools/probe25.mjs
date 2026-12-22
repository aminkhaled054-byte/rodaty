import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9455'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9455/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1500);
for (const h of ['#/dars/kg1-ar-letters','#/dars/pre-letters']){
  await p.evaluate(x=>{location.hash=x;},h); await sleep(2200);
  const rows=await p.evaluate(()=>{
    const out=[]; document.querySelectorAll('*').forEach(function(e){
      if(e.children.length<=3 && /حرف/.test(e.textContent||'') && (e.textContent||'').length<40 && !out.some(o=>o.t===(e.textContent||'').replace(/\s+/g,' ').trim()))
        out.push({cls:(e.className||'')+'',t:(e.textContent||'').replace(/\s+/g,' ').trim()});
    }); return out.slice(0,16);});
  console.log(h, 'HASH='+await p.evaluate(()=>location.hash), 'BODY='+await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,160)));
  console.log(h, JSON.stringify(rows));
}
await p.screenshot({path:'/tmp/dars-list.png'});
await br.close(); srv.kill();
