import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9079, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/games')}catch(e){location.hash='#/games'}}); await sleep(2200);
const st=await page.evaluate(()=>{
  const cards=[...document.querySelectorAll('.game-card')];
  const withSvg=cards.filter(c=>c.querySelector('.g-emoji svg')).length;
  const emoji=cards.map(c=>{const e=c.querySelector('.g-emoji'); return e?e.textContent.trim():'';}).filter(t=>t&&!/^[\\s]*$/.test(t));
  return {cards:cards.length, withSvg, leftoverEmoji:emoji.slice(0,5)};
});
console.log(JSON.stringify(st));
await page.screenshot({path:'/tmp/games-after.png'});
await br.close(); srv.kill();
