import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9105, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/videos')}catch(e){location.hash='#/videos'}}); await sleep(3000);
const r=await page.evaluate(()=>{
  const cards=[...document.querySelectorAll('.video-card')];
  const out=cards.slice(0,5).map(c=>{
    const art=c.querySelector('div, .video-art, .va') || c.firstElementChild;
    const t=c.querySelector('.video-time');
    const cb=c.getBoundingClientRect(), ab=art?art.getBoundingClientRect():null, tb=t?t.getBoundingClientRect():null;
    return {card:{l:Math.round(cb.left),r:Math.round(cb.right),w:Math.round(cb.width)},
      art:ab?{l:Math.round(ab.left),r:Math.round(ab.right),w:Math.round(ab.width)}:null,
      time:tb?{l:Math.round(tb.left),r:Math.round(tb.right),txt:t.textContent}:null};
  });
  const grid=document.querySelector('.video-grid, .vids, .grid');
  const gb=grid?grid.getBoundingClientRect():null;
  return {vw:window.innerWidth, cards:out, grid:gb?{l:Math.round(gb.left),r:Math.round(gb.right),w:Math.round(gb.width)}:null, docW:document.documentElement.scrollWidth};
});
console.log(JSON.stringify(r,null,1));
await page.screenshot({path:'/tmp/vlist.png'});
await br.close(); srv.kill();
