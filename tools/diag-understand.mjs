import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9397, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(400);}
await page.evaluate(()=>{location.hash='#/dars/pre-quran/0';}); await sleep(2400);
for(let k=0;k<2;k++){await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();}); await sleep(900);}
const d=await page.evaluate(()=>{
  const node=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
  const out=[];
  const walk=(el2,depth)=>{ const r=el2.getBoundingClientRect(); const st=getComputedStyle(el2);
    out.push({d:depth,tag:el2.tagName.toLowerCase(),cls:(el2.className||'').toString().slice(0,34),
      top:Math.round(r.top),bot:Math.round(r.bottom),h:Math.round(r.height),
      of:st.overflowY, mh:st.maxHeight, st2:el2.scrollTop+'/'+el2.scrollHeight, op:st.opacity, disp:st.display});
    if(depth<3)[...el2.children].forEach(c=>walk(c,depth+1));};
  walk(node,0);
  return {scrollY:window.scrollY, out:out.slice(0,14)};
});
console.log(JSON.stringify(d,null,1));
await br.close(); srv.kill();
