import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9513'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9513/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1700);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3200);
const st=await p.evaluate(()=>({
  ll:(window.App&&App.state&&App.state.lastLesson)||null,
  set:(function(){try{window.App.state.lastLesson={book:'kg1-ar-letters',idx:0};return window.App.state.lastLesson;}catch(e){return 'ERR '+e}})(),
  wl:(window.LETTER_WORDS||{})['ا']||null,
  wImg:(typeof window.wordImg==='function')?String(window.wordImg('أ')):'no-global'
}));
console.log('STATE', JSON.stringify(st));
// لعبة من المسار الحقيقي
await p.evaluate(()=>{
  window.__lessonGame={kind:'find',data:{answer:'أ',choices:['ب','ت','ج']},back:null};
  window.__lessonId = window.__lessonId || 'kg1-ar-let-01';
  const host=document.createElement('div'); host.id='gh2'; document.body.appendChild(host);
  window.startGame('find',host,function(){});
});
await sleep(2600);
console.log('GAME', JSON.stringify(await p.evaluate(()=>({q:(document.querySelector('.q')||{}).textContent||'',pics:document.querySelectorAll('.opt-pic').length,dbg:(document.getElementById('gh2')||{}).getAttribute?document.getElementById('gh2').getAttribute('data-dbg'):null}))));
await br.close(); srv.kill();
