import { spawn } from 'child_process';
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9035, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const OUT='/tmp/gsheet'; fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
page.on('pageerror',e=>console.log('PAGEERR '+String(e).slice(0,120)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2200);
// 1) balloons (already mounted)
await page.screenshot({path:OUT+'/1-balloons.png'});
// helper: mount a game into the play step card
async function mount(key, idx){
  const ok=await page.evaluate((k)=>{
    const vis=e=>!!e&&e.offsetParent!==null;
    const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
    if(!card) return 'no-card';
    let host=card.querySelector('.sheet-host');
    if(!host){ host=document.createElement('div'); host.className='sheet-host ge-host'; card.appendChild(host); }
    host.innerHTML='';
    /* نخفي كل محتوى اللعبة القديمة — نسيب العنوان بس */
    [...card.children].forEach(ch2=>{ if(ch2!==host && !/step-h|play-seq/.test(ch2.className||'')) ch2.style.display='none'; });
    try { window.startGame(k, host, function(){}); return 'ok'; } catch(e){ return 'err:'+e.message; }
  }, key);
  await sleep(1800);
  await page.screenshot({path:OUT+'/'+idx+'-'+key+'.png'});
  console.log(key, ok);
}
await mount('build', 3);
await mount('memory', 4);
await mount('count', 5);
await br.close(); srv.kill();
