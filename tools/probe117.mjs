import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9953';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
// ---- A) اللعبة: الشريط بعد الغلط + سكرين
await p.evaluate(()=>{location.hash='#/bridge/kg1-ar-let-01';}); await sleep(2600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/العب|اللعبة/.test(x.textContent||''));if(b)b.click();}); await sleep(3200);
await p.evaluate(()=>{const els=[...document.querySelectorAll('button,.opt,.tile')].filter(e=>/^[\u0621-\u064A]$/.test(e.textContent.trim()));const w=els.find(e=>e.textContent.trim()!=='أ');if(w)w.click();});
await sleep(2500);
const g=await p.evaluate(()=>{const f=document.querySelector('.play-fb');const r=f?f.getBoundingClientRect():null;
  return {strip:(f&&f.textContent)||'',visible:!!(r&&r.width>0&&r.height>0),rect:r?[Math.round(r.width),Math.round(r.height),Math.round(r.top)]:null,fs:f?getComputedStyle(f).fontSize:null}});
console.log('GAME_STRIP',JSON.stringify(g));
await p.screenshot({path:'/tmp/game-wrong-strip-390.png'});
// ---- B) سين ← ميم
const found=await p.evaluate(()=>{
  const C=window.CURRICULUM||[];
  let out={books:[],found:null};
  C.forEach(lv=>(lv.subjects||[]).forEach(su=>(su.books||[]).forEach(b=>{
    const has=(b.lessons||[]).some(l=>/السين|سين/.test(l.title||''));
    if(has){ out.books.push({id:b.id,n:(b.lessons||[]).length,sub:su.id,lv:lv.id}); out.found={book:b.id,sub:su.id}; }
  })));
  return out;
});
console.log('BOOKS',JSON.stringify(found));
const res=await p.evaluate(()=>{
  const C=window.CURRICULUM||[];
  let bk=null;
  C.forEach(lv=>(lv.subjects||[]).forEach(su=>(su.books||[]).forEach(b=>{
    if((b.lessons||[]).some(l=>/السين|سين/.test(l.title||''))) { bk=b; bk.subjectId=su.id; }
  })));
  if(!bk) return {err:'no book'};
  const si=bk.lessons.findIndex(l=>/السين|سين/.test(l.title||''));
  const mi=bk.lessons.findIndex(l=>/الميم|ميم/.test(l.title||''));
  const sein=bk.lessons[si], mim=bk.lessons[mi];
  // علّم السين زي ما awardLesson بيعمل
  App.state.learned['dars_'+sein.id]=true; if(window.App&&App.save) App.save();
  return {sein:sein.id,mim:mim.id,si,mi,lockBefore:(window.Unlock&&Unlock.lessonLock)?(Unlock.lessonLock(bk,mi)?'LOCKED':'OPEN'):'n/a'};
});
console.log('SEIN_MIM',JSON.stringify(res));
await p.reload({waitUntil:'domcontentloaded'}); await sleep(2600);
const after=await p.evaluate(()=>{
  let v2=null;try{v2=JSON.parse(localStorage.getItem('rodaty_v2')||'null')}catch(e){}
  const pr=(v2&&v2.profiles||[])[0]||{};
  const C=window.CURRICULUM||[]; let bk=null;
  C.forEach(lv=>(lv.subjects||[]).forEach(su=>(su.books||[]).forEach(b=>{
    if((b.lessons||[]).some(l=>/السين|سين/.test(l.title||''))) { bk=b; bk.subjectId=su.id; }
  })));
  const mi=bk?bk.lessons.findIndex(l=>/الميم|ميم/.test(l.title||'')):-1;
  return {sid:window.__sid||null,stars:pr.stars,learnedKeys:Object.keys(pr.learned||{}).length,
    mimLock:(bk&&mi>=0&&window.Unlock&&Unlock.lessonLock)?(Unlock.lessonLock(bk,mi)?'LOCKED':'OPEN'):'n/a'};
});
console.log('AFTER_REOPEN',JSON.stringify(after));
await br.close(); srv.kill();
