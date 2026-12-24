import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9449, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:791});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3600);
for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;});}catch(e){} if(!c)break; await sleep(450);}
await page.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/1';}); await sleep(2400);
for(let s=0;s<9;s++){
  const st=await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
    const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0];
    return {canvas:!!(n&&n.querySelector('canvas')), locked:b?!!b.disabled:false};});
  if(st.canvas&&st.locked) break;
  if(st.locked){ const sk=await page.evaluate(()=>{const vis=x=>x.offsetParent!==null;
      const b=[...document.querySelectorAll('#app button')].filter(vis).find(x=>/قلتها|تخطى|مش مسموح|بنكمّل/.test((x.textContent||'').trim()));
      if(b){b.click(); return 1;} return 0;}); if(!sk) break; await sleep(950); continue; }
  await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();}); await sleep(750);
}
const snap=async(tag)=>{const d=await page.evaluate(()=>({src:window.__guideSrc, len:(window.__guide||[]).length,
  first:(window.__guide||[]).slice(0,2).map(x=>[Math.round(x.p[0]),Math.round(x.p[1]),x.c]),
  touch:window.__touch||null, st:(()=>{const cvs=[...document.querySelectorAll('.step-node canvas')];
    for(const c of cvs){let el=c; for(let d=0;d<8&&el;d++){ if(typeof el.__state==='function') return el.__state(); el=el.parentElement; }} return null;})()}));
  console.log(tag, JSON.stringify(d));};
await snap('قبل');
const r=await page.evaluate(()=>{const c=document.querySelector('.step-node canvas'); const b=c.getBoundingClientRect(); return {x:b.x,y:b.y,w:b.width,h:b.height};});
const g=await page.evaluate(()=>window.__guide||[]);
const kx=r.w/608, ky=r.h/608;
const p0=[r.x+g[0].p[0]*kx, r.y+g[0].p[1]*ky];
await page.mouse.move(p0[0],p0[1]); await sleep(40); await page.mouse.down(); await sleep(80);
await snap('بعد down');
await page.mouse.move(p0[0],p0[1]+20); await sleep(30);
await snap('بعد حركة ٢٠px');
await page.mouse.up(); await sleep(200);
await snap('بعد up');
await br.close(); srv.kill();
