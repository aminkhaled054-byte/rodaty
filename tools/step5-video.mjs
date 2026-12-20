/* فيديو قصير لخطوة ٥ (اختبار النجوم): ٣ أسئلة صح + الاحتفال */
import { spawn } from 'child_process';
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9011, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const OUT='/tmp/s5frames'; fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:744,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
const cdp=await page.createCDPSession(); let n=0;
cdp.on('Page.screencastFrame', async f=>{ n++; fs.writeFileSync(OUT+'/f'+String(n).padStart(5,'0')+'.jpg', Buffer.from(f.data,'base64')); try{await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId});}catch(e){} });
await cdp.send('Page.startScreencast',{format:'jpeg',quality:70,maxWidth:360,maxHeight:744,everyNthFrame:2});
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="5"]'); if(d)d.click();});
await sleep(2600);
/* سؤال ١: غلط الأول (هزة + أحمر) وبعدين صح */
await page.evaluate(()=>{
  const card=document.querySelector('.quiz-q'); const ans=card&&card.getAttribute('data-answer');
  const os=[...document.querySelectorAll('.quiz-o')].filter(x=>x.offsetParent&&!x.disabled);
  const wrong=os.find(o=>(o.textContent||'').trim()!==ans);
  if(wrong) wrong.click();
});
await sleep(1900);
for(let q=0;q<4;q++){
  const r=await page.evaluate(()=>{
    if(document.querySelector('.cel-overlay')) return 'celeb';
    const card=document.querySelector('.quiz-q'); if(!card) return 'none';
    const ans=card.getAttribute('data-answer')||'';
    const os=[...document.querySelectorAll('.quiz-o')].filter(x=>x.offsetParent&&!x.disabled);
    const hit=os.find(o=>(o.textContent||'').trim()===ans)||os[0];
    if(!hit) return 'none';
    hit.click(); return 'click:'+((hit.textContent||'').trim());
  });
  if(r==='celeb') break;
  await sleep(2300);
}
await sleep(1200);
await sleep(2500);
await page.screenshot({path:'test-artifacts/step5-final.png'});
await cdp.send('Page.stopScreencast'); await sleep(500);
await br.close(); srv.kill();
console.log('frames='+n);
