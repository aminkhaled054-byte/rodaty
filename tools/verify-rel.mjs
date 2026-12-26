import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9711, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/tmp/rod-rel',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new'});

async function loadPage(throttle){
  const p=await br.newPage(); await p.setViewport({width:360,height:791,isMobile:true,hasTouch:true});
  const errs=[], fails=[]; let n=0, bytes=0;
  p.on('console',m=>{ if(m.type()==='error') errs.push(m.text().slice(0,120)); });
  p.on('pageerror',e=>errs.push('PAGEERR '+String(e).slice(0,120)));
  p.on('requestfailed',r=>fails.push(r.url().split('/').pop()));
  p.on('response',async r=>{ n++; try{ const h=r.headers()['content-length']; if(h) bytes+=+h; }catch(e){} });
  if(throttle){ const c=await p.target().createCDPSession();
    await c.send('Network.enable');
    await c.send('Network.emulateNetworkConditions',{offline:false,latency:300,downloadThroughput:400*1024/8,uploadThroughput:400*1024/8});
  }
  const t0=Date.now();
  await p.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded',timeout:60000});
  return {p,errs,fails,stats:()=>({req:n, kb:Math.round(bytes/1024), ms:Date.now()-t0})};
}
/* A: بدون تقييد */
{
  const {p,errs,fails,stats}=await loadPage(false); await sleep(5000);
  const s=stats();
  const st=await p.evaluate(()=>({hero:!!window.HeroStage, canvas:document.querySelectorAll('canvas').length,
    bundle:!!document.querySelector('script[src*="app.bundle"]'), app:!!window.App, ver:window.APP_VER||null}));
  console.log('A '+JSON.stringify({...s, errs:errs.slice(0,4), fails:fails.slice(0,4), ...st}));
  await p.close();
}
/* B: شبكة بطيئة 3G + هل المسرح 3D بيركب */
{
  const {p,errs,fails,stats}=await loadPage(true);
  let mounted=false, ms=null, last=null; const t0=Date.now();
  for(let i=0;i<40;i++){ await sleep(1000);
    const m=await p.evaluate(()=>{ try{ const hosts=[...document.querySelectorAll('[data-hero3d]')];
      const withCanvas=hosts.filter(h=>h.querySelector('canvas')).length;
      return {hosts:hosts.length, withCanvas, hs1:hosts.filter(h=>h.getAttribute('data-hs')==='1').length}; }catch(e){ return {hosts:0,withCanvas:0,hs1:0}; } });
    if(m&&m.withCanvas){ mounted=true; ms=Date.now()-t0; last=m; break; } else { last=m; } }
  const st=await p.evaluate(()=>({three:!!window.THREE, hs:!!window.HeroStage, auto:!!(window.HeroStage&&HeroStage.autoMount)}));
  console.log('B '+JSON.stringify({mounted, ms, hosts:last&&last.hosts, hs1:last&&last.hs1, ...st, errs:errs.slice(0,3), fails:fails.slice(0,3), ...stats()}));
  await p.close();
}
/* C: لفة الدروس */
for(const r of ['pre-letters/0','pre-numbers/0','pre-colors/0','pre-skills/0','pre-quran/0','kg1-ar-letters/4']){
  const p=await br.newPage(); await p.setViewport({width:360,height:791,isMobile:true,hasTouch:true});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,90))); p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,90));});
  await p.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3000);
  for(let g=0;g<4;g++){ const c=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تمام/.test(x.textContent||'')&&x.offsetParent!==null); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(600);}
  await p.evaluate(r2=>{location.hash='#/dars/'+r2;},r); await sleep(3200);
  const o=await p.evaluate(()=>{const cards=[...document.querySelectorAll('.step-card')];
    return {cards:cards.length, first:(cards[0]&&cards[0].querySelector('.step-h')?cards[0].querySelector('.step-h').textContent.trim():null),
      visible:cards.filter(c=>c.offsetHeight>0).length};});
  console.log('C '+r+' '+JSON.stringify({...o, errs:errs.slice(0,2)}));
  await p.close();
}
await br.close(); srv.kill();
