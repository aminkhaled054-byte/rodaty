import { spawn } from 'child_process';
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9045, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const OUT='/tmp/real5'; fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
page.on('pageerror',e=>console.log('PAGEERR '+String(e).slice(0,140)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2600);
const st1=await page.evaluate(()=>{const b=document.querySelector('.step-card .play-seq'); return b?b.textContent:'no-seq';});
await page.screenshot({path:OUT+'/balloons.png'});
// jump to game 2 (find) inside the REAL sequence
const j=await page.evaluate(()=>{const vis=e=>!!e&&e.offsetParent!==null; const card=[...document.querySelectorAll('.step-card')].filter(vis)[0]; const pb=card; try{ if(pb.__jump){ pb.__jump(1); return 'jump-ok'; } }catch(e){return 'err:'+e.message;} return 'no-jump';});
await sleep(2600);
const st2=await page.evaluate(()=>{const b=document.querySelector('.step-card .play-seq'); const q=document.querySelector('.step-card .prompt'); return (b?b.textContent:'no-seq')+' | '+(q?q.textContent.trim():'no-prompt');});
await page.screenshot({path:OUT+'/find.png'});
console.log('seq1:',st1,'| jump:',j,'| seq2:',st2);
await br.close(); srv.kill();
