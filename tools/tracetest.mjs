import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9203, B='http://127.0.0.1:'+PORT;
const route=process.argv[2]||'#/dars/pre-numbers/2';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true});
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(1500);
try{ await page.waitForFunction(()=>window.App&&window.App.state,{timeout:15000}); }catch(e){}
try{await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});}catch(e){}
await sleep(1000);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{Students.skipAsk&&Students.skipAsk()}catch(e){}});
await page.evaluate(r=>{try{App.go(r)}catch(e){location.hash=r}}, route); await sleep(2400);
const steps=[];
for(let i=0;i<8;i++){
  const st=await page.evaluate(()=>{
    const vis=[...document.querySelectorAll('.step-card')].filter(c=>c.offsetParent!==null);
    const c=vis[0]; const cv=c?c.querySelector('.tp-canvas'):null;
    return {h:(c&&c.querySelector('.step-h')?c.querySelector('.step-h').textContent:'')||'?', canvas:!!cv,
      tp: window.__tp||null, cvW: cv?Math.round(cv.width):0};
  });
  steps.push(st);
  if(st.tp) break;
  const adv=await page.evaluate(()=>{const b=[...document.querySelectorAll('.steps-next,button')].find(x=>/التالي/.test((x.textContent||'').trim())&&x.offsetParent); if(b&&!b.disabled){b.click();return true;} return false;});
  await sleep(1500);
  if(!adv) break;
}
console.log(JSON.stringify(steps,null,1).slice(0,1400));
await br.close(); srv.kill();
