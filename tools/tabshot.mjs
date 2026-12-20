import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9075, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await sleep(1500);
const sw=await page.evaluate(()=>{const b=document.querySelector('.b2-switch'); if(!b) return null; const r=b.getBoundingClientRect(); return {w:Math.round(r.width),h:Math.round(r.height),txt:b.textContent.trim()};});
console.log('switch', JSON.stringify(sw));
const info=await page.evaluate(()=>{const a=document.querySelector('#tabs a.active')||document.querySelector('#tabs a'); if(!a) return null; const cs=getComputedStyle(a); const l=a.querySelector('.t-label'); const ls=l?getComputedStyle(l):null; const r=a.getBoundingClientRect(); return {tabBg:cs.backgroundColor, tabColor:cs.color, labelColor:ls?ls.color:null, rect:{w:Math.round(r.width),h:Math.round(r.height)}, txt:a.textContent.trim()};});
console.log(JSON.stringify(info));
await page.screenshot({path:'/tmp/tabs.png', clip:{x:0,y:640,width:360,height:105}});
await br.close(); srv.kill();
