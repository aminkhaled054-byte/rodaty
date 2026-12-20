import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9173, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1,hasTouch:true});
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(2200);
try{await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});}catch(e){}
await sleep(1000);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){}});
await page.evaluate(()=>{try{App.go('#/num')}catch(e){location.hash='#/num'}}); await sleep(1400);
const out=await page.evaluate(()=>{
  const lum=c=>{const m=c.match(/[\d.]+/g).map(Number).slice(0,3).map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return 0.2126*m[0]+0.7152*m[1]+0.0722*m[2]};
  const bgOf=el=>{let e=el;while(e){const b=getComputedStyle(e).backgroundColor;if(b&&!/rgba\(0, 0, 0, 0\)|transparent/.test(b))return b;e=e.parentElement;}return 'rgb(255,255,255)'};
  return [...document.querySelectorAll('.tile-grid .tile')].map(t=>{
    const ti=t.querySelector('.t-title'), su=t.querySelector('.t-sub');
    const bg=bgOf(ti); const c1=getComputedStyle(ti).color, c2=su?getComputedStyle(su).color:null;
    const r=(a,b)=>{const L1=lum(a),L2=lum(b);return +(((Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05)).toFixed(2))};
    return {txt:ti.textContent.trim(), bg, title:c1, ratio:r(c1,bg), sub:su?su.textContent.trim():'', subColor:c2, subRatio:c2?r(c2,bg):null};
  });
});
console.log(JSON.stringify(out,null,1));
await page.evaluate(()=>{const hs=[...document.querySelectorAll('h2.section-title')];const t=hs.find(x=>/الألوان/.test(x.textContent)); if(t)t.scrollIntoView({block:'start'});}); await sleep(700);
await page.screenshot({path:'/tmp/colors-fix-360.png'});
await br.close(); srv.kill();
