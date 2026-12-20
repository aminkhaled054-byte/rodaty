import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9157, B='http://127.0.0.1:'+PORT;
const tag = process.argv[2] || 'x';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true,isMobile:true});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(1800);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(900);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){}});
for(const [name,route] of [['home','#/home'],['games','#/games'],['dars','#/dars/pre-numbers/2']]){
  await page.evaluate((r)=>{try{App.go(r)}catch(e){location.hash=r}},route);
  await sleep(1800);
  await page.screenshot({path:`/tmp/shot-${tag}-${name}.png`});
}
await br.close(); srv.kill();
console.log('shots done', tag);
