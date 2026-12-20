import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9097, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/games')}catch(e){location.hash='#/games'}}); await sleep(1800);
const r=await page.evaluate(()=>{
  const strip=document.querySelector('.goal-strip');
  const ls=Object.keys(localStorage).filter(k=>/goal|fam|day|star/i.test(k)).map(k=>k+'='+String(localStorage.getItem(k)).slice(0,60));
  return {strip: strip?strip.textContent.replace(/\s+/g,' ').trim():null, ls,
    t: strip?strip.querySelector('.gs-t').textContent:null, ok: strip&&strip.querySelector('.gs-ok')?true:false,
    s: strip&&strip.querySelector('.gs-s')?strip.querySelector('.gs-s').textContent:null};
});
console.log(JSON.stringify(r));
await page.screenshot({path:'/tmp/goal.png', clip:{x:0,y:150,width:360,height:120}});
await br.close(); srv.kill();
