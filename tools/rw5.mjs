import { spawn } from 'child_process';
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9047, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const OUT='/tmp/rw5'; fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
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
const measure=async(tag)=>{
  const r=await page.evaluate(()=>{
    const vis=e=>!!e&&e.offsetParent!==null;
    const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
    const R=e=>{const b=e.getBoundingClientRect();return {t:Math.round(b.top),h:Math.round(b.height),b:Math.round(b.bottom)};};
    const host=card.querySelector('.ge-host, .sheet-host');
    const next=[...document.querySelectorAll('button')].filter(b=>vis(b)&&/التالي/.test(b.textContent)).map(R)[0];
    return {card:R(card), host:host?R(host):null, next:next||null};
  });
  console.log(tag, JSON.stringify(r));
};
const clickText=async(t)=>{ const ok=await page.evaluate((txt)=>{
  const vis=e=>!!e&&e.offsetParent!==null;
  const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
  const cands=[...card.querySelectorAll('button, .opt, .balloon, .pool-btn')].filter(vis);
  const hit=cands.find(e=>(e.textContent||'').replace(/\s+/g,'').includes(txt));
  if(!hit) return 'no:'+txt;
  hit.click(); return 'clicked:'+txt;
}, t); await sleep(1000); return ok; };
await measure('balloons');
console.log(await clickText('ب'));
await page.screenshot({path:OUT+'/balloons-wrong.png'});
await sleep(1400);
console.log(await clickText('أ'));
await sleep(900);
await page.screenshot({path:OUT+'/balloons-right.png'});
// find
await page.evaluate(()=>{const vis=e=>!!e&&e.offsetParent!==null; const card=[...document.querySelectorAll('.step-card')].filter(vis)[0]; if(card.__jump) card.__jump(1);});
await sleep(2600);
await measure('find');
console.log(await clickText('ل'));
await page.screenshot({path:OUT+'/find-wrong.png'});
await sleep(1400);
console.log(await clickText('أ'));
await sleep(900);
await page.screenshot({path:OUT+'/find-right.png'});
// count (mounted)
async function mount(k){ await page.evaluate((key)=>{const vis=e=>!!e&&e.offsetParent!==null; const card=[...document.querySelectorAll('.step-card')].filter(vis)[0]; let host=card.querySelector('.sheet-host'); if(!host){host=document.createElement('div');host.className='sheet-host ge-host';card.appendChild(host);} host.innerHTML=''; [...card.children].forEach(c=>{if(c!==host&&!/step-h/.test(c.className||''))c.style.display='none';}); window.startGame(key,host,function(){});}, k); await sleep(1900); }
await mount('count'); await measure('count');
console.log(await clickText('٦'));
await page.screenshot({path:OUT+'/count-wrong.png'});
await sleep(1400);
console.log(await clickText('٣'));
await sleep(900);
await page.screenshot({path:OUT+'/count-right.png'});
await mount('build'); await measure('build');
await br.close(); srv.kill();
