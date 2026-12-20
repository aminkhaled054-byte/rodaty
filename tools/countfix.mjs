import { spawn } from 'child_process';
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9049, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const OUT='/tmp/countfix'; fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
const errs=[]; page.on('pageerror',e=>errs.push(String(e).slice(0,120)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2400);
await page.evaluate(()=>{const vis=e=>!!e&&e.offsetParent!==null; const card=[...document.querySelectorAll('.step-card')].filter(vis)[0]; let host=card.querySelector('.sheet-host'); if(!host){host=document.createElement('div');host.className='sheet-host ge-host';card.appendChild(host);} host.innerHTML=''; [...card.children].forEach(c=>{if(c!==host&&!/step-h/.test(c.className||''))c.style.display='none';}); window.startGame('count',host,function(){});});
await sleep(1900);
const snap=async()=>page.evaluate(()=>{const vis=e=>!!e&&e.offsetParent!==null; const host=[...document.querySelectorAll('.ge-host,.sheet-host')].filter(vis)[0]; const head=host.querySelector('.rn')||host.querySelector('.round'); const fb=host.querySelector('.play-fb'); return {head:head?head.textContent.trim():'', fb:fb?fb.textContent.trim():'', fbOk:!!host.querySelector('.play-fb.ok'), opts:[...host.querySelectorAll('.opt')].map(o=>o.textContent.trim()), prompt:(host.querySelector('.q')||{}).textContent||''};});
console.log('round1', JSON.stringify(await snap()));
// عدّ البالونات من الـprompt
const info=await page.evaluate(()=>{const vis=e=>!!e&&e.offsetParent!==null; const host=[...document.querySelectorAll('.ge-host,.sheet-host')].filter(vis)[0]; const box=[...host.querySelectorAll('div')].find(d=>d.style.letterSpacing==='4px'); return {emoji:box?box.textContent:'', n:box?[...box.textContent].length:0};});
console.log('countBox', JSON.stringify(info));
// دوس غلط الأول: أول خيار مش مساوي للعدد
const wrongIdx=await page.evaluate((n)=>{const vis=e=>!!e&&e.offsetParent!==null; const host=[...document.querySelectorAll('.ge-host,.sheet-host')].filter(vis)[0]; const opts=[...host.querySelectorAll('.opt')]; const ar=v=>String(v).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]); const i=opts.findIndex(o=>o.textContent.trim()!==ar(n)); return i;}, info.n);
if(wrongIdx>=0){ await page.evaluate((i)=>{const vis=e=>!!e&&e.offsetParent!==null; const host=[...document.querySelectorAll('.ge-host,.sheet-host')].filter(vis)[0]; [...host.querySelectorAll('.opt')][i].click();}, wrongIdx); await sleep(500); console.log('after-wrong', JSON.stringify(await snap())); await page.screenshot({path:OUT+'/count-wrong.png'}); await sleep(1600); }
// دلوقتي الإجابة الصح
const okIdx=await page.evaluate((n)=>{const vis=e=>!!e&&e.offsetParent!==null; const host=[...document.querySelectorAll('.ge-host,.sheet-host')].filter(vis)[0]; const opts=[...host.querySelectorAll('.opt')]; const ar=v=>String(v).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]); return opts.findIndex(o=>o.textContent.trim()===ar(n));}, info.n);
await page.evaluate((i)=>{const vis=e=>!!e&&e.offsetParent!==null; const host=[...document.querySelectorAll('.ge-host,.sheet-host')].filter(vis)[0]; [...host.querySelectorAll('.opt')][i].click();}, okIdx);
await sleep(600); console.log('after-right', JSON.stringify(await snap()));
await page.screenshot({path:OUT+'/count-right.png'});
await sleep(1600); console.log('next-round', JSON.stringify(await snap()));
console.log('pageerrors', JSON.stringify(errs));
await br.close(); srv.kill();
