/* قياس خطوات درس KG1 بعد إضافة صفحة الكتاب: عدد الكروت، الصورة اتحملت، مفيش تعدية، «التالي» مفتوح وقت المدح */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9314, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:791});
const errs=[]; page.on('pageerror',e=>errs.push(String(e).slice(0,120)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3400);
const steps=await page.evaluate(()=>{
  const cards=[...document.querySelectorAll('.step-card')];
  const dots=document.querySelectorAll('.step-dot').length;
  return {cards:cards.length, dots, heads:cards.map(c=>(c.querySelector('.step-h')||{}).textContent)};
});
console.log('STEPS', JSON.stringify(steps));
// نلف على الخطوات ونقيس كل واحدة
const meas=[];
for(let i=0;i<steps.cards;i++){
  const r=await page.evaluate(async(i)=>{
    const wrap=document.querySelector('.steps');
    if(wrap&&wrap.__show) wrap.__show(i);
    await new Promise(z=>setTimeout(z,900));
    const card=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent);
    let overV=0,overH=0;
    [...document.querySelectorAll('#app *')].filter(e=>e.offsetParent).forEach(e=>{const b=e.getBoundingClientRect(); if(b.width<2||b.height<2)return; if(b.bottom>window.innerHeight+1)overV=Math.max(overV,Math.round(b.bottom-window.innerHeight)); if(b.right>window.innerWidth+1)overH=Math.max(overH,Math.round(b.right-window.innerWidth));});
    const bp=card?card.querySelector('.book-page img, img'):null;
    const bpr=bp?bp.getBoundingClientRect():null;
    return {i, head:card?(card.querySelector('.step-h')||{}).textContent:null, cardH:card?Math.round(card.getBoundingClientRect().height):0,
      overV, overH, docOverX:document.documentElement.scrollWidth-window.innerWidth,
      img:bp?{src:(bp.currentSrc||bp.src).split('/').pop(), nat:bp.naturalWidth, w:Math.round(bpr.width), h:Math.round(bpr.height)}:null};
  },i);
  meas.push(r);
}
console.log('MEASURED'); meas.forEach(m=>console.log(JSON.stringify(m)));
console.log('errors', errs.slice(0,3));
await page.screenshot({path:'/downloads/v1017-bookpage.png'});
await br.close(); srv.kill();
