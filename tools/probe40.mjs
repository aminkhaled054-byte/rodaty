import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9485'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
try{ await br.defaultBrowserContext().overridePermissions('http://127.0.0.1:9485',['audioCapture','microphone']); }catch(e){}
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,160)));
await p.goto('http://127.0.0.1:9485/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
// ١) اختبار الدرس: ٣ عشوائيين
for(let k=0;k<3;k++){
  await p.evaluate(()=>{location.hash='#/home';}); await sleep(500);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2600);
  const q=await p.evaluate(()=>{
    try{
      const s=window.App&&App.state&&App.state.lastLesson; 
      const bk=window.__findBook?window.__findBook('kg1-ar-letters'):null;
      return null;
    }catch(e){return String(e);}
  });
  const first=await p.evaluate(()=>{const t=document.querySelector('.test-sub');return t?t.textContent.trim():null;});
  console.log('RUN'+k,'sub=',first);
}
// ٢) لعبة «فين حرف أ»: كل الجولات صور؟
await p.evaluate(()=>{ location.hash='#/dars/kg1-ar-letters/0'; }); await sleep(2200);
await p.evaluate(()=>{
  window.App.state.lastLesson={book:'kg1-ar-letters',idx:0};
  window.__lessonGame={kind:'find',data:{answer:'أ',choices:['ب','ت','ج']},back:null};
  const host=document.createElement('div'); host.id='gh'; document.body.appendChild(host);
  window.startGame('find',host,function(){});
});
await sleep(2600);
for(let r=0;r<3;r++){
  const info=await p.evaluate(()=>({
    q:(document.querySelector('.q')||{}).textContent||'',
    pics:document.querySelectorAll('.opt-pic').length,
    opts:[...document.querySelectorAll('.opt')].map(b=>(b.textContent||'').trim().slice(0,6))
  }));
  console.log('ROUND'+r, JSON.stringify(info));
  await p.evaluate(()=>{const b=[...document.querySelectorAll('.opt')].find(x=>!x.disabled);if(b)b.click();});
  await sleep(2200);
}
await br.close(); srv.kill();
