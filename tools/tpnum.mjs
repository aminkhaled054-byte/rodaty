import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9117, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
page.on('pageerror',e=>console.log('ERR',String(e).slice(0,120)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(400);}
await page.evaluate(()=>{try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
await sleep(3500);
// jump to write step
const info=await page.evaluate(()=>{
  const w=document.querySelector('.steps');
  try{ if(w&&w.__complete) for(let i=0;i<6;i++) w.__complete(i); if(w&&w.__show) w.__show(5);}catch(e){}
  const g=document.querySelector('.tp-ghost');
  const cv=document.querySelector('.tp-canvas');
  const r=g?g.getBoundingClientRect():null, rc=cv?cv.getBoundingClientRect():null;
  const cs=g?getComputedStyle(g):null;
  return {ghost:g?g.textContent:null, gRect:r?{w:Math.round(r.width),h:Math.round(r.height),x:Math.round(r.x),y:Math.round(r.y)}:null,
    gOpacity:cs?cs.opacity:null, gFont:cs?cs.fontSize:null, gColor:cs?cs.color:null, gDisplay:cs?cs.display:null,
    cvRect:rc?{w:Math.round(rc.width),h:Math.round(rc.height)}:null, guide:(window.__tpGuide||null)};
});
console.log('INFO',JSON.stringify(info));
await page.screenshot({path:'/tmp/tpnum.png'});
await br.close(); srv.kill();
