import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9118, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(400);}
await page.evaluate(()=>{try{App.go('#/dars/pre-numbers/2')}catch(e){location.hash='#/dars/pre-numbers/2'}});
await sleep(3500);
for(let i=0;i<8;i++){
  await page.evaluate(i=>{const w=document.querySelector('.steps'); try{w.__show(i)}catch(e){}},i);
  await sleep(350);
  const m=await page.evaluate(()=>{
    const g=document.querySelector('.tp-ghost'), cv=document.querySelector('.tp-canvas'), card=[...document.querySelectorAll('.step-card')].find(c=>c.offsetParent && c.querySelector('.tp-ghost'));
    const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),x:Math.round(r.x),y:Math.round(r.y)}};
    const cs=g?getComputedStyle(g):null;
    return {g:g?g.textContent:null, gR:R(g), cvR:R(cv), cardR:R(card), fs:cs?cs.fontSize:null, lh:cs?cs.lineHeight:null, ff:cs?cs.fontFamily.slice(0,20):null, vis:cs?cs.visibility:null};
  });
  console.log(i, JSON.stringify(m));
  if(m.gR && m.gR.w>10){ await page.screenshot({path:'/tmp/tpnum-'+i+'.png'}); }
}
await br.close(); srv.kill();
