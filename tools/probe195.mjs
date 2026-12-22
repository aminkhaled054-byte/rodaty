import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10281';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
for (const [W,H] of [[390,844],[1024,768]]) {
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
  await p.goto(`${BASE}/manager.html`,{waitUntil:'domcontentloaded'}); await sleep(2500);
  // دخول محلي
  const inputs=await p.evaluate(()=>[...document.querySelectorAll('input')].map(i=>({ph:i.placeholder,type:i.type})));
  console.log('INPUTS', JSON.stringify(inputs).slice(0,300));
  await p.evaluate(()=>{
    const ins=[...document.querySelectorAll('input')];
    const code=ins.find(i=>/كود/.test(i.placeholder||''))||ins[0];
    const pin=ins.find(i=>/رمز|PIN|الرمز/.test(i.placeholder||''))||ins[1];
    if(code){code.value='HAMZA-2026';code.dispatchEvent(new Event('input',{bubbles:true}));}
    if(pin){pin.value='1234';pin.dispatchEvent(new Event('input',{bubbles:true}));}
    const b=[...document.querySelectorAll('button')].find(x=>/دخول|ابدأ/.test(x.textContent||''));
    if(b) b.click();
  });
  await sleep(2500);
  await p.evaluate(()=>{location.hash='#/sub';}); await sleep(2000);
  const info=await p.evaluate(()=>({hash:location.hash, h1:(document.querySelector('.m-h1')||{}).textContent||null,
    text:(document.getElementById('m-main')||{}).innerText?.replace(/\n+/g,' | ').slice(0,600)}));
  console.log(`${W}x${H}`, JSON.stringify(info));
  await p.screenshot({path:`/tmp/sub-${W}.png`});
  await p.close();
}
await br.close(); srv.kill();
