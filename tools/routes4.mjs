import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', B='https://hamza.mofawadpro.tech';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new'});
for(const r of ['', '#/parents', '#/revision', '#/dars/pre-numbers/8']){
  const p=await br.newPage(); await p.setViewport({width:360,height:791,isMobile:true,hasTouch:true});
  const errs=[];
  p.on('pageerror',e=>errs.push('PAGEERR '+String(e).slice(0,100)));
  p.on('console',m=>{ if(m.type()==='error'){ const t=m.text(); if(!/beacon|ERR_FAILED|Failed to load resource/.test(t)) errs.push(t.slice(0,100)); } });
  await p.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded',timeout:60000}); await sleep(2800);
  for(let g=0;g<5;g++){ const c=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تمام|يلا/.test(x.textContent||'')&&x.offsetParent!==null); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(600);}
  if(r){ await p.evaluate(r2=>{location.hash=r2;},r); await sleep(3200); }
  const o=await p.evaluate(()=>({screen:(document.querySelector('.screen')||{}).className||'',
    cards:document.querySelectorAll('.step-card').length,
    h1:(document.querySelector('.screen h1, .screen h2')||{}).textContent||null,
    ov:Math.round((document.documentElement.scrollWidth-document.documentElement.clientWidth)*10)/10}));
  console.log('R4 '+(r||'#/')+' '+JSON.stringify({...o, errs:errs.slice(0,3)}));
  await p.close();
}
await br.close();
