import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9103, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
const ids=await page.evaluate(()=>{try{return (window.VIDEOS||[]).slice(0,5).map(v=>v.id);}catch(e){return [];}});
console.log('ids', JSON.stringify(ids));
for(const w of [360,375,390]){
  await page.setViewport({width:w,height:745,deviceScaleFactor:1});
  for(const id of (ids.length?ids.slice(0,3):['n49J2Y29rgA'])){
    await page.evaluate((i)=>{try{App.go('#/watch/'+encodeURIComponent(i))}catch(e){location.hash='#/watch/'+i}}, id);
    await sleep(1200);
    const r=await page.evaluate(()=>{
      const d=document.querySelector('.w-dur'); if(!d) return null;
      const b=d.getBoundingClientRect();
      return {left:Math.round(b.left), right:Math.round(b.right), vw:window.innerWidth, overflow:Math.round(b.right-window.innerWidth)};
    });
    console.log(w, id, JSON.stringify(r));
  }
}
await br.close(); srv.kill();
