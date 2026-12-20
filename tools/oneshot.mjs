import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9183, B='http://127.0.0.1:'+PORT;
const route=process.argv[2]||'#/dars/pre-letters/0', out=process.argv[3]||'/tmp/one.png';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true});
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(2400);
try{await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});}catch(e){}
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){}});
await page.evaluate(r=>{try{App.go(r)}catch(e){location.hash=r}}, route); await sleep(2200);
await page.evaluate(()=>{document.querySelectorAll('#app .modal,#app [class*=overlay],#app [class*=ask]').forEach(e=>{if(/اسمك|الموبايل/.test(e.textContent||''))e.remove();});});
await sleep(400);
const info=await page.evaluate(()=>({steps:document.querySelectorAll('.step-card').length, txt:(document.querySelector('.step-card')||{}).innerText||''}));
console.log(JSON.stringify(info).slice(0,300));
await page.screenshot({path:out});
await br.close(); srv.kill();
