import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9477'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9477',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,160)));
await p.goto('http://127.0.0.1:9477/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3000);
if(!(await p.evaluate(()=>!!document.querySelector('.steps')))){
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3000);
}
const r=await p.evaluate(()=>{
  const q=(s)=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)};};
  const all=[...document.querySelectorAll('.steps-foot button, .steps-foot a')].map(b=>({t:(b.textContent||'').trim().slice(0,14),r:(()=>{const x=b.getBoundingClientRect();return {x:Math.round(x.x),y:Math.round(x.y),w:Math.round(x.width),h:Math.round(x.height)};})()}));
  return {foot:q('.steps-foot'), extra:q('.steps-extra'), next:q('.steps-next'), btns:all,
    vh:window.innerHeight, bodyH:document.body.scrollHeight};
});
console.log('RECTS', JSON.stringify(r));
await p.screenshot({path:'/tmp/step1.png'});
await br.close(); srv.kill();
