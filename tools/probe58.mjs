import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9521'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9521',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9521/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3000);
await p.evaluate(()=>{const w=document.querySelector('.steps');if(w&&w.__show)w.__show(3);}); await sleep(1800);
const info=await p.evaluate(()=>{
  const card=document.querySelector('.step-pos');
  const sel=window.getSelection?String(window.getSelection().toString()).slice(0,60):'';
  const kids=card?[...card.children].map(c=>({cls:c.className, h:Math.round(c.getBoundingClientRect().height), fs:getComputedStyle(c).fontSize})):[];
  const cs=card?getComputedStyle(card):null;
  return {sel, card:card?{y:Math.round(card.getBoundingClientRect().y),h:Math.round(card.getBoundingClientRect().height),disp:cs.display,just:cs.justifyContent,align:cs.alignItems,pad:cs.padding}:null, kids};
});
console.log('INFO', JSON.stringify(info));
await br.close(); srv.kill();
