import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9956';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
const cdp=await p.target().createCDPSession();
await cdp.send('Emulation.setCPUThrottlingRate',{rate:6});
await p.goto(`http://127.0.0.1:${PORT}/index.html?t=`+Date.now(),{waitUntil:'domcontentloaded'});
const t0=Date.now();
await sleep(120);
const s1=await p.evaluate(()=>({skel:!!document.getElementById('boot-skel'),rows:document.querySelectorAll('#boot-skel .bsk-row').length,app:document.getElementById('app').children.length}));
console.log('T120',JSON.stringify(s1));
await p.screenshot({path:'/tmp/skeleton-390.png'});
// استنى لحد ما الرسم يحصل
let removedAt=null;
for(let i=0;i<40;i++){
  await sleep(250);
  const r=await p.evaluate(()=>({skel:!!document.getElementById('boot-skel'),rows:document.querySelectorAll('.dars-row,.lesson-row,.dars-list a').length,txt:document.body.innerText.replace(/\n+/g,' | ').slice(0,80)}));
  if(!r.skel && removedAt===null){ removedAt=Date.now()-t0; console.log('SKEL_REMOVED_AT_MS',removedAt,JSON.stringify(r).slice(0,160)); break; }
}
await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
await sleep(600);
const fin=await p.evaluate(()=>({skel:!!document.getElementById('boot-skel'),txt:document.body.innerText.replace(/\n+/g,' | ').slice(0,120)}));
console.log('FINAL',JSON.stringify(fin).slice(0,200));
await p.screenshot({path:'/tmp/skeleton-after-390.png'});
await br.close(); srv.kill();
