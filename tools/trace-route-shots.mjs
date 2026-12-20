import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8947, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for (const route of ['#/trace/pre/'+encodeURIComponent('أ'), '#/trace/pre/1', '#/trace/pre/'+encodeURIComponent('١')]) {
  const page=await browser.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3500);
  await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
  await sleep(1200);
  for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(900);}
  await page.evaluate(r=>{location.hash=r;}, route);
  await sleep(2500);
  const m=await page.evaluate(()=>{
    const box=document.querySelector('.trace-wrap'); const cv=document.querySelector('#traceCanvas');
    const t=document.querySelector('.page-title');
    const card=cv?cv.closest('.screen, .write-stage, section'):null;
    const br=box?box.getBoundingClientRect():null, cr=cv?cv.getBoundingClientRect():null;
    return {title:t?t.textContent.trim():null, box:br?[Math.round(br.width),Math.round(br.height)]:null,
      cvCss:cr?[Math.round(cr.width),Math.round(cr.height)]:null, cvPx:cv?[cv.width,cv.height]:null,
      cardH: card?Math.round(card.getBoundingClientRect().height):null, cut: cr&&br ? (cr.top < br.top-1 || cr.bottom > br.bottom+1) : null};
  });
  console.log(route, JSON.stringify(m));
  await page.screenshot({path:'test-artifacts/route-'+encodeURIComponent(route.split('/').pop())+'.png'});
  await page.close();
}
await browser.close(); srv.kill();
