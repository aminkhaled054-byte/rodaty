import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9179, B='http://127.0.0.1:'+PORT;
const tag=process.argv[2]||'x';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true});
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(2400);
try{await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});}catch(e){}
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){}});
const all={};
for(const [name,route] of [['home','#/home'],['dars','#/dars/pre-numbers/2'],['games','#/games'],['num','#/num'],['en','#/en'],['videos','#/videos']]){
  await page.evaluate(r=>{try{App.go(r)}catch(e){location.hash=r}}, route); await sleep(1500);
  const d=await page.evaluate(()=>{const m={};document.querySelectorAll('#app *').forEach(e=>{if(!e.children.length&&(e.textContent||'').trim()){const fs=getComputedStyle(e).fontSize;m[fs]=(m[fs]||0)+1;}});return m;});
  all[name]=d;
  await page.screenshot({path:`/tmp/fs-${tag}-${name}.png`});
}
console.log(tag, JSON.stringify(all));
await br.close(); srv.kill();
