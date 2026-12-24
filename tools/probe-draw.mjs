import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9455, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:791,isMobile:true,hasTouch:true});
const IDX=+(process.argv[2]||1);
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3600);
for(let g=0;g<5;g++){let c=0; try{c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;});}catch(e){} if(!c)break; await sleep(450);}
await page.evaluate(i=>{location.hash='#/dars/kg1-ar-letters/'+i;},IDX); await sleep(2400);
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
const info=await page.evaluate(()=>{const cvs=[...document.querySelectorAll('.step-node canvas')];
  for(const c of cvs){let el=c; for(let d=0;d<8&&el;d++){ if(typeof el.__pts==='function'){
    const n=el.__count?el.__count():0; const arr=[]; for(let k=0;k<n;k++){ const p=el.__pts(k)||[]; arr.push(p); }
    return {n, arr}; } el=el.parentElement; }} return null;});
const st=()=>page.evaluate(()=>{const cvs=[...document.querySelectorAll('.step-node canvas')];
  for(const c of cvs){let el=c; for(let d=0;d<8&&el;d++){ if(typeof el.__state==='function'){ const s=el.__state(); return {grab:s.grab,si:s.si,idx:s.idx,prog:s.progress,won:s.won}; } el=el.parentElement; }} return null;});
console.log('درس',IDX,'· ضربات',info.n,'· قبل',JSON.stringify(await st()));
for(let k=0;k<info.n;k++){
  const arr=info.arr[k];
  if(arr.length<2){ await page.touchscreen.touchStart(arr[0][0],arr[0][1]); await sleep(80); await page.touchscreen.touchEnd(); await sleep(400); continue; }
  const dense=[[arr[0][0],arr[0][1]]];
  for(let i=1;i<arr.length;i++){ const a=arr[i-1],b=arr[i]; const d=Math.hypot(b[0]-a[0],b[1]-a[1]); const n=Math.max(1,Math.ceil(d/4));
    for(let j=1;j<=n;j++) dense.push([a[0]+(b[0]-a[0])*j/n, a[1]+(b[1]-a[1])*j/n]); }
  await page.touchscreen.touchStart(dense[0][0],dense[0][1]); await sleep(50);
  for(const p of dense.slice(1)){ await page.touchscreen.touchMove(p[0],p[1]); await sleep(10); }
  await page.touchscreen.touchEnd(); await sleep(400);
  console.log(' بعد ضربة',k+1,':',JSON.stringify(await st()));
}
console.log('النهاية:',JSON.stringify(await st()));
await br.close(); srv.kill();
