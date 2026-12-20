import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9085, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
for (const h of ['#/hikayat','#/lessons','#/games','#/board']) {
  await page.evaluate((hh)=>{try{App.go(hh)}catch(e){location.hash=hh}}, h); await sleep(1500);
  await page.evaluate(()=>{ window.scrollTo(0, document.body.scrollHeight); const b=document.querySelector('#app')||document.body; b.scrollTop=b.scrollHeight; });
  await sleep(700);
  const r=await page.evaluate(()=>{
    const tabs=document.querySelector('#tabs'); const tr=tabs?tabs.getBoundingClientRect():null;
    const scr=[...document.querySelectorAll('.screen')].filter(e=>e.offsetParent!==null)[0] || document.querySelector('.screen');
    if(!scr||!tr) return null;
    // آخر عنصر محتوى ظاهر
    let last=null, maxB=-1;
    scr.querySelectorAll('*').forEach(e=>{ if(e.children.length) return; if(e.offsetParent===null) return; const b=e.getBoundingClientRect().bottom; if(b>maxB){maxB=b; last=e;} });
    const padBottom=getComputedStyle(scr).paddingBottom;
    return {tabsTop:Math.round(tr.top), lastBottom:Math.round(maxB), overlap:Math.round(maxB-tr.top), padBottom, scrollH:scr.scrollHeight, clientH:scr.clientHeight};
  });
  console.log(h, JSON.stringify(r));
}
await br.close(); srv.kill();
