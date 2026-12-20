import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8941, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const browser=await puppeteer.launch({executablePath:CHROME,protocolTimeout:120000,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for (const vp of [{w:360,h:695},{w:360,h:640},{w:360,h:560},{w:360,h:745},{w:320,h:640},{w:412,h:915}]) {
  const page=await browser.newPage(); await page.setViewport({width:vp.w,height:vp.h,deviceScaleFactor:2});
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3500);
  await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
  await sleep(1200);
  for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(900);}
  await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0');}catch(e){location.hash='#/dars/pre-letters/0';}});
  for(let w=0;w<14;w++){const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(500);}
  await sleep(1200);
  let found=-1;
  for (let s=0;s<8;s++){
    await page.evaluate(k=>{const w=document.querySelector('.steps'); if(w&&w.__show)w.__show(k);}, s);
    await sleep(900);
    const has=await page.evaluate(()=>{const e=document.querySelector('.gt-stage'); return !!e && e.getBoundingClientRect().width>50;});
    if(has){found=s;break;}
  }
  if(found<0){console.log(vp.w+'x'+vp.h+' NO TRACE STEP'); await page.close(); continue;}
  const m=await page.evaluate(()=>{
    const st=document.querySelector('.gt-stage').getBoundingClientRect();
    const cv=document.querySelector('.gt-stage canvas'); const cr=cv.getBoundingClientRect();
    const bar=document.querySelector('.gt-bar'); const br=bar?bar.getBoundingClientRect():null;
    const foot=document.querySelector('.steps-foot'); const fr=foot?foot.getBoundingClientRect():null;
    return {stage:[Math.round(st.width),Math.round(st.height)], canvas:[Math.round(cr.width),Math.round(cr.height)],
      stageBottom:Math.round(st.bottom), barBottom:br?Math.round(br.bottom):null, footTop:fr?Math.round(fr.top):null,
      cardBottom: (()=>{const c=document.querySelector('.step-card'); return c?Math.round(c.getBoundingClientRect().bottom):null;})(), overflowX: document.documentElement.scrollWidth>innerWidth, overflowY: document.documentElement.scrollHeight>innerHeight+1};
  });
  console.log(vp.w+'x'+vp.h+' step'+found+' '+JSON.stringify(m));
  await page.screenshot({path:`test-artifacts/trace-${vp.w}x${vp.h}.png`});
  await page.close();
}
await browser.close(); srv.kill();
