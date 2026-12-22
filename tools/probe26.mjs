import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9457'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9457',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const clickOpt=async(t)=>await p.evaluate(tt=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>(x.textContent||'').includes(tt));if(b){b.click();return true;}return false;},t);
const chip=async(t)=>await p.evaluate(tt=>{const b=[...document.querySelectorAll('.ts-chip-l')].find(x=>(x.textContent||'').trim()===tt&&!x.disabled);if(b){b.click();return true;}return false;},t);
const cardShot=async(path)=>{const h=await p.$('.ts-card')||await p.$('.ts-q')||await p.$('.test-card');
  if(h){await h.screenshot({path});console.log('shot',path);} else {await p.screenshot({path});console.log('full',path);}};
const reach=async()=>{
  await p.goto('http://127.0.0.1:9457/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1500);
  await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
  for(let i=0;i<8;i++){
    const t=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' '));
    if(/سؤال 4 من 4/.test(t)) return true;
    if(/فين؟/.test(t)) await clickOpt('في الأول'); else await clickOpt('أَسَد');
    await sleep(2100);
  }
  return false;
};
console.log('reach ok', await reach());
for(const c of ['أ','س','د']){ await chip(c); await sleep(700); }
await sleep(1500);
console.log('RESULT-HASH', await p.evaluate(()=>location.hash), 'BODY', await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,80)));
await p.evaluate(()=>{const a=[...document.querySelectorAll('.icon-btn,button')].find(x=>(x.textContent||'').trim()==='←');if(a)a.click();}); await sleep(1800);
console.log('BACK-FROM-RESULT', await p.evaluate(()=>location.hash));
await br.close(); srv.kill(); process.exit(0);
await cardShot('/downloads/tour/q4-slots-empty.png');
for(const c of ['أ','س','د']){ await chip(c); await sleep(600); }
await sleep(500);
await cardShot('/downloads/tour/q4-word-asd.png');
console.log('CORRECT-TXT', await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,120)));
console.log('reach2 ok', await reach());
await cardShot('/downloads/tour/q4-slots-empty2.png');
for(const c of ['د','س','أ']){ const ok=await chip(c); await sleep(650); console.log('rev '+c+' ok='+ok); }
await sleep(500);
await cardShot('/downloads/tour/q4-reversed-rejected.png');
console.log('REV-TXT', await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,140)));
console.log('REV-SLOTS', await p.evaluate(()=>[...document.querySelectorAll('.ts-slots .ts-slot')].map(c=>c.textContent.trim()).join(',')));
await br.close(); srv.kill();
