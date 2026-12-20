import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8999, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for(const vp of [{w:360,h:745},{w:360,h:560}]){
  const page=await br.newPage(); await page.setViewport({width:vp.w,height:vp.h,deviceScaleFactor:1});
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
  await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
  await sleep(1300);
  for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
  await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
  await sleep(2600);
  await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
  await sleep(2400);
  const m1=await page.evaluate(()=>{const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return {y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height),b:Math.round(b.bottom)};};const card=[...document.querySelectorAll('.step-card')].find(c=>c.offsetParent);const bal=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent);return {card:r(card), balloon:r(bal[0]), n:bal.length, body:r(document.querySelector('.steps-body'))};});
  console.log(vp.w+'x'+vp.h+' balloons', JSON.stringify(m1));
  await page.screenshot({path:'test-artifacts/play-balloon-'+vp.w+'x'+vp.h+'.png'});
  /* روح لجولة الصور */
  for(let i=0;i<12;i++){
    const a=await page.evaluate(()=>{const bs=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent&&!b.classList.contains('is-done')); if(bs.length){const hit=bs.find(b=>b.querySelector('svg'))||bs[0]; hit.click(); return 'b';} const p=[...document.querySelectorAll('.ge-pic')].filter(x=>x.offsetParent); if(p.length) return 'pic'; return 'n';});
    if(a==='pic') break;
    await sleep(1400);
  }
  const m2=await page.evaluate(()=>{const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return {y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height),b:Math.round(b.bottom)};};const pics=[...document.querySelectorAll('.ge-pic')].filter(p=>p.offsetParent);
  const c=[...document.querySelectorAll('.step-card')].filter(x=>x.offsetParent).map(x=>({cls:x.className,w:Math.round(x.getBoundingClientRect().width),ow:x.offsetWidth,cw:getComputedStyle(x).width,tr:getComputedStyle(x).transform,z:getComputedStyle(x).zoom,bodyPad:getComputedStyle(document.querySelector('.steps-body')).paddingInline,t:(x.innerText||'').replace(/\n/g,'|').slice(0,40)}));
  return {cards:c,n:pics.length, first:r(pics[0]), card:r([...document.querySelectorAll('.step-card')].find(c=>c.offsetParent)), body:r(document.querySelector('.steps-body'))};});
  console.log(vp.w+'x'+vp.h+' pics', JSON.stringify(m2));
  await page.screenshot({path:'test-artifacts/play-pics-'+vp.w+'x'+vp.h+'.png'});
  await page.close();
}
await br.close(); srv.kill();
