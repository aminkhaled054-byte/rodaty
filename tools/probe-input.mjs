import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9453, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:791,isMobile:true,hasTouch:true});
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
const grab=()=>page.evaluate(()=>{const cvs=[...document.querySelectorAll('.step-node canvas')];
  for(const c of cvs){let el=c; for(let d=0;d<8&&el;d++){ if(typeof el.__state==='function'){ const s=el.__state(); return {grab:s.grab, si:s.si, idx:s.idx, prog:s.progress}; } el=el.parentElement; }} return null;});
const start=await page.evaluate(()=>{for(const c of document.querySelectorAll('.step-node canvas')){ let el=c; for(let d=0;d<8&&el;d++){ if(typeof el.__pts==='function'){ const p=el.__pts(0)||[]; if(p.length) return [p[0][0],p[0][1]]; } el=el.parentElement; } } return null;});
console.log('نقطة البداية', start, '· قبل:', JSON.stringify(await grab()));
// (أ) ماوس
await page.mouse.move(start[0],start[1]); await page.mouse.down(); await sleep(120);
console.log('ماوس down →', JSON.stringify(await grab()));
await page.mouse.up(); await sleep(200);
// (ب) لمس
await page.touchscreen.touchStart(start[0],start[1]); await sleep(120);
console.log('لمس start →', JSON.stringify(await grab()));
await page.touchscreen.touchMove(start[0],start[1]+18); await sleep(80);
console.log('لمس move →', JSON.stringify(await grab()));
await page.touchscreen.touchEnd(); await sleep(200);
console.log('لمس end →', JSON.stringify(await grab()));
await br.close(); srv.kill();
