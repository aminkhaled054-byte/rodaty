import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9383, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const route=process.argv[2]||'pre-letters/1', at=+(process.argv[3]||2);
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(400);}
await page.evaluate(r=>{location.hash='#/dars/'+r;},route); await sleep(2400);
await page.evaluate(i=>{const w=document.querySelector('.steps'); if(w&&w.__show)w.__show(i);},at); await sleep(600);
const d=await page.evaluate(()=>{
  const vis=e=>e.offsetParent!==null;
  const node=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
  const info=[];
  node.querySelectorAll('*').forEach(e=>{const b=e.getBoundingClientRect(); if(!vis(e)||b.width<6||b.height<6)return;
    info.push({tag:e.tagName.toLowerCase(),cls:(e.className||'').toString().slice(0,30),txt:(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,24),
      x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height),dis:!!e.disabled});});
  return {html:node.outerHTML.replace(/\s+/g,' ').slice(0,1200), info:info.slice(0,26)};
});
console.log(d.html);
console.log(JSON.stringify(d.info,null,1));
await page.screenshot({path:'/downloads/step3-'+route.replace(/\//g,'-')+'.png'});
await br.close(); srv.kill();
