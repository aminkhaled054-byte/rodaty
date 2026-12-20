import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9025, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const H=+(process.argv[2]||640);
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:H,deviceScaleFactor:1});
page.on('console',m=>{const t=m.text(); if(/error|Error|undefined/.test(t)) console.log('CONSOLE '+t.slice(0,160));});
page.on('pageerror',e=>console.log('PAGEERR '+String(e).slice(0,200)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2600);
// play balloons for real
for(let r=0;r<3;r++){
  const ok=await page.evaluate(()=>{const t=(window.__lessonGame||{}).target; const bs=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent); const b=bs.find(x=>(x.getAttribute('data-letter')||x.textContent.trim())===t); if(b){b.click(); return true;} return false;});
  console.log('round',r+1,'clicked='+ok);
  await sleep(1400);
}
for(let i=0;i<20;i++){
  const s=await page.evaluate(()=>{const vis=e=>!!e&&e.offsetParent!==null; const card=[...document.querySelectorAll('.step-card')].filter(vis)[0];
    return {txt:(card?card.textContent:'').slice(0,60), balloons:document.querySelectorAll('.balloon').length, opts:document.querySelectorAll('.opt').length, celeb:!!document.querySelector('.cel-overlay'), lg:(window.__lessonGame||{}).kind||null};});
  console.log(i, JSON.stringify(s));
  await page.screenshot({path:'/tmp/s4w/f'+String(i).padStart(2,'0')+'.png'});
  await sleep(500);
}
const geo=await page.evaluate(()=>{
  const vis=e=>!!e&&e.offsetParent!==null;
  const opts=[...document.querySelectorAll('.opt')].filter(vis);
  const foot=[...document.querySelectorAll('.steps-foot')].filter(vis)[0];
  const body=document.querySelector('.steps-body');
  const r=e=>{const b=e.getBoundingClientRect();return {top:Math.round(b.top),bottom:Math.round(b.bottom),h:Math.round(b.height)}};
  return {n:opts.length, opts:opts.map(r), foot:foot?r(foot):null,
    gapToFoot: (opts.length&&foot)?Math.round(foot.getBoundingClientRect().top-opts[opts.length-1].getBoundingClientRect().bottom):null,
    bodyH: body?Math.round(body.getBoundingClientRect().height):null, vh:innerHeight, scrollH:document.documentElement.scrollHeight};
});
console.log('GEO '+JSON.stringify(geo));
await br.close(); srv.kill();
