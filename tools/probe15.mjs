import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9435'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const clickOpt=async(t)=>await p.evaluate(tt=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>(x.textContent||'').includes(tt));if(b){b.click();return true;}return false;},t);
await p.goto('http://127.0.0.1:9435/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1500);
await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
// غلطة واحدة في سؤال ١ (٣/٤)
await clickOpt('زَهْرَة'); await sleep(1600);
await clickOpt('أَسَد'); await sleep(2100);
await clickOpt('في الأول'); await sleep(2100);
await clickOpt('أَسَد'); await sleep(2100);
for(const c of ['أ','س','د']){ await p.evaluate(tt=>{const b=[...document.querySelectorAll('.ts-chip-l')].find(x=>(x.textContent||'').trim()===tt&&!x.disabled);if(b)b.click();},c); await sleep(600); }
await sleep(1200);
const info=await p.evaluate(()=>{
  const lit=[...document.querySelectorAll('.ts-cel .stars > *')].filter(x=>x.tagName.toLowerCase()==='svg'||!x.classList.contains('off')).length;
  const all=[...document.querySelectorAll('.ts-cel .stars > *')].length;
  return {lit,all,label:(document.querySelector('.ts-mystars')||{}).textContent||'',sub:(document.querySelector('.ts-cel .s')||{}).textContent||''};
});
console.log('STARS', JSON.stringify(info));
await p.screenshot({path:'/tmp/stars34.png'});
const r=await p.evaluate(()=>{const c=document.querySelector('.ts-cel');const b=c.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height};});
console.log('RECT',JSON.stringify(r));
await br.close(); srv.kill();
