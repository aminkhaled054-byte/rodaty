import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9018, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,200)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2600);
// jump to game 2
const j=await page.evaluate(()=>{const pb=document.querySelector('.step-card'); const all=[...document.querySelectorAll('.step-card')]; let box=null; for(const a of all){ if(a.__jump){box=a;break;} } if(!box) return 'no-jump'; box.__jump(1); return 'ok';});
await sleep(1800);
const st=await page.evaluate(()=>{const box=[...document.querySelectorAll('.step-card')].filter(x=>x.offsetParent)[0]; const cls=new Set(); box.querySelectorAll('*').forEach(e=>{ (e.className||'').toString().split(/\s+/).forEach(c=>{if(c)cls.add(c)}); }); return {cls:[...cls].slice(0,40), btns:box.querySelectorAll('button').length};});
console.log(j, JSON.stringify(st));
await page.screenshot({path:'test-artifacts/step4-g2.png'});
await br.close(); srv.kill();
