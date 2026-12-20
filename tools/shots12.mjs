import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9007, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for(const vp of [{w:360,h:745},{w:360,h:560}]){
  const page=await br.newPage(); await page.setViewport({width:vp.w,height:vp.h,deviceScaleFactor:2});
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
  await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
  await sleep(1300);
  for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
  await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
  await sleep(2800);
  const m1=await page.evaluate(()=>{const c=[...document.querySelectorAll('.step-card')].filter(x=>x.offsetParent)[0];const b=document.querySelector('.steps-body');return {card:Math.round(c.getBoundingClientRect().height),body:Math.round(b.getBoundingClientRect().height),cardBottom:Math.round(c.getBoundingClientRect().bottom),bodyBottom:Math.round(b.getBoundingClientRect().bottom)};});
  console.log(vp.w+'x'+vp.h+' step1', JSON.stringify(m1));
  await page.screenshot({path:'test-artifacts/step1-'+vp.w+'x'+vp.h+'.png'});
  await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="2"]'); if(d)d.click();});
  await sleep(2200);
  const m2=await page.evaluate(()=>{
    const c=[...document.querySelectorAll('.step-card')].filter(x=>x.offsetParent)[0];
    const junk=[...c.querySelectorAll('*')].filter(e=>{const t=(e.textContent||'').trim(); return /^[.…⋯]{1,3}$/.test(t) || (e.className||'').toString().indexOf('mic-more')>=0;}).map(e=>e.className+'|'+((e.textContent||'').trim()));
    const errEl=c.querySelector('.mic-err');
    return {card:Math.round(c.getBoundingClientRect().height), junk, errVisible:errEl?getComputedStyle(errEl).display:'none', errH:errEl?Math.round(errEl.getBoundingClientRect().height):0};
  });
  console.log(vp.w+'x'+vp.h+' step2', JSON.stringify(m2));
  await page.screenshot({path:'test-artifacts/step2-'+vp.w+'x'+vp.h+'.png'});
  await page.close();
}
await br.close(); srv.kill();
