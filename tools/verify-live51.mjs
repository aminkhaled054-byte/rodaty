import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', B='https://hamza.mofawadpro.tech';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new'});
async function page(){ const p=await br.newPage(); await p.setViewport({width:360,height:791,isMobile:true,hasTouch:true}); return p; }
/* أ) الأرقام على اللايف */
{
  const p=await page(); let n=0, bytes=0; const errs=[];
  p.on('response',async r=>{ n++; try{ const h=r.headers()['content-length']; if(h) bytes+=+h; else if(r.headers()['content-encoding']){ } }catch(e){} });
  p.on('pageerror',e=>errs.push(String(e).slice(0,90)));
  p.on('console',m=>{ if(m.type()==='error') errs.push(m.text().slice(0,90)); });
  const t0=Date.now();
  await p.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded',timeout:60000});
  await sleep(6000);
  const st=await p.evaluate(()=>({ver:window.APP_VER||null, bundle:!!document.querySelector('script[src*="app.bundle"]'),
    sw:(navigator.serviceWorker&&navigator.serviceWorker.controller)?'controlled':'none'}));
  console.log('L1 '+JSON.stringify({req:n, kb:Math.round(bytes/1024), ms:Date.now()-t0, ...st, errs:errs.slice(0,3)}));
  await p.close();
}
/* ب) لفة الدروس + عنوان صفحة الكتاب */
for(const r of ['pre-letters/0','pre-numbers/0','pre-colors/0','pre-skills/0','pre-quran/0','pre-numbers/8']){
  const p=await page(); const errs=[];
  p.on('pageerror',e=>errs.push(String(e).slice(0,80))); p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,80));});
  await p.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3000);
  for(let g=0;g<5;g++){ const c=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تمام|يلا/.test(x.textContent||'')&&x.offsetParent!==null); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(600);}
  await p.evaluate(r2=>{location.hash='#/dars/'+r2;},r); await sleep(3200);
  const o=await p.evaluate(()=>{const cards=[...document.querySelectorAll('.step-card')];
    return {cards:cards.length, titles:cards.map(c=>{const h=c.querySelector('.step-h'); return h?h.textContent.trim():null;}).filter(Boolean)};});
  console.log('L2 '+r+' '+JSON.stringify({...o, errs:errs.slice(0,2)}));
  await p.close();
}
await br.close();
