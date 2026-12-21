import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9303'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.evaluateOnNewDocument(()=>{
  try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){}
  window.__aud=[];
  const P=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){ const src=String(this.currentSrc||this.src||'').split('/').pop(); const p=P.apply(this,arguments);
    if(p&&p.then) p.then(()=>window.__aud.push({src,state:'playing'})).catch(e=>window.__aud.push({src,state:'blocked',err:String(e&&e.name||e)}));
    else window.__aud.push({src,state:'playing'});
    return p; };
});
await page.goto('http://127.0.0.1:9303/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4800);
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(2200);
await page.evaluate(()=>{ try{App.go('#/dars/pre-letters/0');}catch(e){} }); await sleep(4000);
const len=await page.evaluate(()=>{ const w=document.querySelector('.steps'); return w&&w.__len?w.__len():0; });
let prev=0;
for(let i=0;i<len;i++){
  await sleep(6500);
  const r=await page.evaluate((prev)=>{
    const nodes=[...document.querySelectorAll('.step-node')];
    const act=nodes.find(x=>x.offsetParent!==null);
    return { h:act?((act.querySelector('.step-h')||{}).textContent||'').trim():'', aud:window.__aud.slice(prev) };
  }, prev);
  console.log('STEP'+i+' '+JSON.stringify({h:r.h, aud:r.aud.map(a=>a.state+':'+a.src+(a.err?'('+a.err+')':''))}));
  prev=(await page.evaluate(()=>window.__aud.length));
  await page.evaluate((i)=>{ const w=document.querySelector('.steps'); if(w&&w.__complete) w.__complete(i); }, i);
  await sleep(500);
  await page.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b)b.click(); });
  await sleep(1500);
}
console.log('VER '+await page.evaluate(()=>(document.querySelector('#app-ver-tag')||{}).textContent||''));
await br.close(); srv.kill();
