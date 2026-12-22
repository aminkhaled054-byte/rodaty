import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9421'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9421',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const txt=async()=>await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,220));
const clickText=async(t)=>{const ok=await p.evaluate(tt=>{const b=[...document.querySelectorAll('button')].find(x=>(x.textContent||'').includes(tt));if(b){b.click();return true;}return false;},t);return ok;};
const slots=async()=>await p.evaluate(()=>{
  const row=document.querySelector('.ts-slots');
  if(!row) return null;
  const r=row.getBoundingClientRect();
  const cells=[...row.children].map(c=>({t:c.textContent.trim(),x:Math.round(c.getBoundingClientRect().x),w:Math.round(c.getBoundingClientRect().width)}));
  return {dir:getComputedStyle(row).direction, flex:getComputedStyle(row).flexDirection, rowX:Math.round(r.x), cells,
    bank:[...document.querySelectorAll('.ts-chip-l')].map(b=>b.textContent.trim())};
});
const go=async()=>{await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
  if(!(await p.evaluate(()=>!!document.querySelector('.ts-slots,.ts-opt')))){
    await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
    await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(2800);} };
await p.goto('http://127.0.0.1:9421/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();});
await sleep(1700);
await go();
console.log('Q1', await txt());
await clickText('أَسَد'); await sleep(1500);
console.log('Q2', await txt());
await clickText('في الأول'); await sleep(1500);
console.log('Q3', await txt());
await clickText('أَسَد'); await sleep(1600);
console.log('Q4', await txt());
console.log('SLOTS0', JSON.stringify(await slots()));
await p.screenshot({path:'/tmp/order-before.png'});
// ترتيب صح: أ ثم س ثم د
for (const c of ['أ','س','د']) { await clickText(c); await sleep(700); console.log('after '+c, JSON.stringify(await slots())); }
await sleep(600);
await p.screenshot({path:'/tmp/order-after.png'});
console.log('AFTER-CORRECT', await txt());
await br.close(); srv.kill();
