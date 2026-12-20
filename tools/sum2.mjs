import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9022, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="5"]'); if(d)d.click();});
await sleep(2200);
for(let q=0;q<2;q++){
  await page.evaluate(()=>{const c=[...document.querySelectorAll('.quiz-q')].filter(x=>x.offsetParent)[0]; if(!c)return; const a=c.getAttribute('data-answer'); [...c.querySelectorAll('.quiz-o')].forEach(o=>{if(o.textContent.trim()===a)o.click();});});
  await sleep(1400);
}
await sleep(600);
await page.evaluate(()=>{const b=[...document.querySelectorAll('.celeb-go')].find(x=>x.offsetParent); if(b)b.click();});
await sleep(1500);
const m=await page.evaluate(()=>{
  const vis=e=>!!e&&e.offsetParent!==null;
  const sum=document.querySelector('.lesson-sum');
  const foot=[...document.querySelectorAll('.steps-foot')][0];
  const nextB=[...document.querySelectorAll('.steps-next')][0];
  const dots=[...document.querySelectorAll('.step-dot')].map(d=>({cls:d.className.replace('step-dot','').trim(),on:d.classList.contains('is-on'),done:d.classList.contains('is-done')}));
  const lg=sum?sum.querySelector('.sum-letter'):null;
  return {sum:!!sum, sumTxt:sum?sum.textContent.trim():null, footDisp:foot?getComputedStyle(foot).display:null,
    nextShown:vis(nextB), nextTxt:nextB?nextB.textContent.trim():null, dots, counter:(document.querySelector('#star-count')||{textContent:'?'}).textContent.trim(),
    letter:lg?lg.textContent:null, letterFont:lg?getComputedStyle(lg).fontFamily:null};
});
console.log(JSON.stringify(m));
await page.screenshot({path:'test-artifacts/sum-v467.png'});
await br.close(); srv.kill();
