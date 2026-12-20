import { spawn } from 'child_process';
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9041, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const OUT='/tmp/sheet5'; fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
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
await sleep(2400);
await page.screenshot({path:OUT+'/balloons.png'});
async function mount(key){
  const info=await page.evaluate((k)=>{
    const vis=e=>!!e&&e.offsetParent!==null;
    const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
    if(!card) return 'no-card';
    let host=card.querySelector('.sheet-host');
    if(!host){ host=document.createElement('div'); host.className='sheet-host ge-host'; card.appendChild(host); }
    host.innerHTML='';
    [...card.children].forEach(c=>{ if(c!==host && !/step-h/.test(c.className||'')) c.style.display='none'; });
    try { window.startGame(k, host, function(){}); } catch(e){ return 'err:'+e.message; }
    return 'ok';
  }, key);
  await sleep(1900);
  const cls=await page.evaluate(()=>{const h=document.querySelector('.sheet-host'); if(!h)return ''; const set=new Set(); h.querySelectorAll('*').forEach(e=>{ if(e.className&&typeof e.className==='string') e.className.split(/\s+/).forEach(c=>{if(c)set.add(c);}); }); return [...set].slice(0,40).join(' ');});
  await page.screenshot({path:OUT+'/'+key+'.png'});
  console.log(key, info, '|', cls);
}
await mount('find'); await mount('build'); await mount('count'); await mount('memory');
await br.close(); srv.kill();
