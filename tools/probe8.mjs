import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9423'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9423',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const clickOpt=async(t)=>{const ok=await p.evaluate(tt=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>(x.textContent||'').includes(tt));if(b){b.click();return true;}return false;},t);return ok;};
const chip=async(t)=>{const ok=await p.evaluate(tt=>{const b=[...document.querySelectorAll('.ts-chip-l')].find(x=>(x.textContent||'').trim()===tt&&!x.disabled);if(b){b.click();return true;}return false;},t);return ok;};
const slots=async()=>await p.evaluate(()=>{const row=document.querySelector('.ts-slots');if(!row)return null;
  return {dir:row.getAttribute('dir'),flex:getComputedStyle(row).flexDirection,
    cells:[...row.children].map(c=>({t:c.textContent.trim(),x:Math.round(c.getBoundingClientRect().x)})),
    bank:[...document.querySelectorAll('.ts-chip-l')].map(b=>b.textContent.trim()),
    fb:(document.querySelector('.ts-fb')||{}).textContent||''};});
const reach=async()=>{
  await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(2500);
  if(!(await p.evaluate(()=>!!document.querySelector('.ts-opt')))){
    await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1600);
    await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);}
  for (let i=0;i<8;i++){
    const t=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' '));
    if(/سؤال 4 من 4/.test(t)) return;
    if(/فين؟/.test(t)) await clickOpt('في الأول');
    else if(/أول كلمة إيه/.test(t)) await clickOpt('أَسَد');
    else await clickOpt('أَسَد');
    await sleep(2100);
  }
};
await p.goto('http://127.0.0.1:9423/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();});
await sleep(1600);
await reach();
console.log('Q4', await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,150)));
console.log('SLOTS0', JSON.stringify(await slots()));
for(const c of ['أ','س','د']){ const ok=await chip(c); await sleep(600); console.log('tap '+c+' ok='+ok, JSON.stringify(await slots())); }
await sleep(500);
await p.screenshot({path:'/tmp/order-ok.png'});
console.log('AFTER', await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,180)));
// محاولة مقلوبة
await reach();
for(const c of ['د','س','أ']){ const ok=await chip(c); await sleep(600); console.log('rev '+c+' ok='+ok, JSON.stringify(await slots())); }
await sleep(400);
await p.screenshot({path:'/tmp/order-rev.png'});
console.log('AFTER-REV', await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,180)));
await br.close(); srv.kill();
