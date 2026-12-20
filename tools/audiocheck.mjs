/* بيقيس مسار الصوت فعليًا: بيفتح درس، بيدوس زرار الصوت، وبيسجّل اللي اتشغّل. */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9185, B='http://127.0.0.1:'+PORT;
const route=process.argv[2]||'#/dars/pre-letters/2';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true});
await page.evaluateOnNewDocument(()=>{
  window.__played=[];
  const P=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){ try{window.__played.push(this.currentSrc||this.src||'?');}catch(e){} return P.apply(this,arguments).catch(()=>{}); };
  const A=window.Audio;
  window.Audio=function(src){ const a=new A(src); try{window.__played.push('ctor:'+src);}catch(e){} return a; };
});
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(2400);
try{await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});}catch(e){}
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(350);}
await page.evaluate(()=>{try{window.Students&&Students.skipAsk&&Students.skipAsk()}catch(e){}});
await page.evaluate(r=>{try{App.go(r)}catch(e){location.hash=r}}, route); await sleep(2200);
/* نمشي خطوات لحد ما بلوكات الشرح تظهر */
const steps=[];
for(let i=0;i<4;i++){
  const st=await page.evaluate(()=>{
    const cards=document.querySelectorAll('.step-card').length;
    const say=[...document.querySelectorAll('.say-btn')].map(b=>b.offsetParent!==null?'ظاهر':'مخفي');
    const chips=document.querySelectorAll('.wchip').length;
    const txt=(document.querySelector('.step-card')||{}).innerText||'';
    return {cards, say, chips, txt:txt.replace(/\s+/g,' ').slice(0,60)};
  });
  steps.push(st);
  const next=await page.evaluate(()=>{
    try { if (window.LessonSteps && LessonSteps.show) { LessonSteps.show(1+i); return 'api'; } } catch(e) {}
    const b=[...document.querySelectorAll('.steps-next, button')].find(x=>/التالي/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;});
  await sleep(1400);
  if(!next) break;
}
const keyInfo=await page.evaluate(()=>{
  const out={};
  try{ out.wordKey_mawz = Voice.wordKey ? Voice.wordKey('مَوْز') : 'no-fn'; }catch(e){ out.wordKey_mawz='err'; }
  try{ out.letterKey_meem = Voice.letterKey ? Voice.letterKey('م') : 'no-fn'; }catch(e){}
  out.sayBtns=[...document.querySelectorAll('.say-btn')].map(b=>({shown:b.offsetParent!==null, label:(b.getAttribute('aria-label')||'').slice(0,12)}));
  return out;
});
/* دوس على أول زرار صوت ظاهر */
const clicked=await page.evaluate(()=>{const b=[...document.querySelectorAll('.say-btn')].find(x=>x.offsetParent!==null); if(!b)return false; b.click(); return true;});
await sleep(2500);
const played=await page.evaluate(()=>window.__played||[]);
console.log(JSON.stringify({route, steps, keyInfo, clicked, played: played.slice(0,6)}, null, 1));
await br.close(); srv.kill();
