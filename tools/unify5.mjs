import { spawn } from 'child_process';
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9051, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const OUT='/tmp/unify5'; fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
const errs=[]; page.on('pageerror',e=>errs.push(String(e).slice(0,140)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2600);
const snap=async(tag)=>{
  const r=await page.evaluate(()=>{
    const vis=e=>!!e&&e.offsetParent!==null;
    const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
    const R=e=>{const b=e.getBoundingClientRect();return {t:Math.round(b.top),h:Math.round(b.height),b:Math.round(b.bottom),w:Math.round(b.width),l:Math.round(b.left)};};
    const lsn=[...card.querySelectorAll('.game-listen')].filter(vis)[0];
    const next=[...document.querySelectorAll('button')].filter(b=>vis(b)&&/التالي/.test(b.textContent))[0];
    const opt=[...card.querySelectorAll('.opt')].filter(vis)[0];
    const pool=[...card.querySelectorAll('.pool-btn')].filter(vis)[0];
    const obj=[...card.querySelectorAll('.count-obj')].filter(vis)[0];
    const cs=e=>{const s=getComputedStyle(e);return {color:s.color,ff:s.fontFamily.split(',')[0],fw:s.fontWeight,fs:s.fontSize,bg:s.backgroundColor,br:s.borderRadius};};
    return {
      card:R(card), next:next?R(next):null, gapToNext: next?Math.round(next.getBoundingClientRect().top-card.getBoundingClientRect().bottom):null,
      listen: lsn?{...R(lsn), text:lsn.textContent.trim(), cls:lsn.className, cs:cs(lsn)}:null,
      opt: opt?{...R(opt), cs:cs(opt), text:opt.textContent.trim()}:null,
      pool: pool?{...R(pool), cs:cs(pool)}:null,
      obj: obj?{...R(obj), cs:cs(obj)}:null,
      objs: card.querySelectorAll('.count-obj').length,
      contentH: (function(){var h=0;[...card.children].forEach(c=>{if(c.offsetParent!==null)h+=c.getBoundingClientRect().height;});return Math.round(h);})()
    };
  });
  console.log(tag, JSON.stringify(r));
  await page.screenshot({path:OUT+'/'+tag+'.png'});
};
await snap('745-balloons');
await page.evaluate(()=>{const vis=e=>!!e&&e.offsetParent!==null; const card=[...document.querySelectorAll('.step-card')].filter(vis)[0]; if(card.__jump) card.__jump(1);});
await sleep(2600); await snap('745-find');
async function mount(k){ await page.evaluate((key)=>{const vis=e=>!!e&&e.offsetParent!==null; const card=[...document.querySelectorAll('.step-card')].filter(vis)[0]; let host=card.querySelector('.sheet-host'); if(!host){host=document.createElement('div');host.className='sheet-host ge-host';card.appendChild(host);} host.innerHTML=''; [...card.children].forEach(c=>{if(c!==host&&!/step-h/.test(c.className||''))c.style.display='none';}); window.startGame(key,host,function(){});}, k); await sleep(2000); }
await mount('build'); await snap('745-build');
await mount('count'); await snap('745-count');
await page.setViewport({width:360,height:560,deviceScaleFactor:2}); await sleep(1200); await snap('560-count');
await mount('build'); await snap('560-build');
await page.setViewport({width:360,height:640,deviceScaleFactor:2}); await sleep(1000); await mount('count'); await snap('640-count');
console.log('errors', JSON.stringify(errs));
await br.close(); srv.kill();
