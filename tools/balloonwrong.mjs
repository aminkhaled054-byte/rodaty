import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9089, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}}); await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();}); await sleep(2600);
const before=await page.evaluate(()=>{
  const bs=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent);
  return {n:bs.length, letters:bs.map(b=>b.getAttribute('data-letter')), head:(document.querySelector('.balloon-head')||{}).textContent};
});
console.log('before', JSON.stringify(before));
// دوس على أول بالون مش الحرف المطلوب
const clicked=await page.evaluate(()=>{
  const head=(document.querySelector('.balloon-head')||{}).textContent||'';
  const m=head.match(/«(.+?)»/); const target=m?m[1]:'';
  const bs=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent);
  const wrong=bs.find(b=>b.getAttribute('data-letter')!==target);
  if(!wrong) return 'no-wrong';
  wrong.click(); return 'clicked:'+wrong.getAttribute('data-letter')+' target:'+target;
});
console.log(clicked);
for (const ms of [120,300,700,1200,2000,3000]) {
  await sleep(ms===120?120:ms-120);
  const s=await page.evaluate(()=>{
    const bs=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent);
    return {t:Date.now()%100000, head:(document.querySelector('.balloon-head')||{}).textContent, n:bs.length, cls:bs.map(b=>b.className.replace('balloon','').trim()).filter(Boolean), fb:!!document.querySelector('.play-fb')};
  });
  console.log('+'+ms, JSON.stringify(s));
}
await page.screenshot({path:'/tmp/balloon-wrong.png'});
await br.close(); srv.kill();
