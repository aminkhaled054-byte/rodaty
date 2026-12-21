import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9320, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const OUT='/downloads/tour';
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:695,deviceScaleFactor:1});
await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); localStorage.setItem('hamza.student.asked','1'); }catch(e){} });
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await sleep(4000);
const shot = async (n) => { await page.screenshot({path:`${OUT}/test-${n}.png`}); };
const st = () => page.evaluate(()=>({
  q: (document.querySelector('.ts-q')||{}).textContent||'',
  prog: (document.querySelector('.ts-p')||{}).textContent||'',
  opts: [...document.querySelectorAll('.ts-tile')].map(b=>(b.textContent||'').trim()),
  cls: [...document.querySelectorAll('.ts-tile')].map(b=>b.className),
  btns: [...document.querySelectorAll('.ts-btn')].map(b=>(b.textContent||'').trim())
}));
/* اختيار شخصية الأول — من غيره التطبيق بيفضل على شاشة الترحيب */
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b) b.click(); });
await sleep(2600);
/* ١) دخول الاختبار */
await page.evaluate(()=>{ try{App.go('#/test/pre-let-0');}catch(e){location.hash='#/test/pre-let-0';} });
await sleep(2600);
await shot('01-start');
console.log('S01 '+JSON.stringify(await st()).slice(0,240));
/* نجيب الإجابات الصح من البنك */
const ans = await page.evaluate(()=>{ try{ return window.Tests.byLesson('pre-let-0').map(q=>String(q.answer)); }catch(e){ return []; } });
const norm = (t) => String(t||'').replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,'').replace(/[\s\u200f\u200e]/g,'').trim();
const ANSN = ans.map(norm);
console.log('ANS '+JSON.stringify(ans));
/* ٢) إجابة غلط على السؤال الأول */
let s = await st();
const wrong = s.opts.find(o=>!ANSN.includes(norm(o)));
if (wrong) { await page.evaluate(t=>{ const b=[...document.querySelectorAll('.ts-tile')].find(x=>(x.textContent||'').trim()===t); if(b)b.click(); }, wrong); await sleep(700); await shot('02-wrong'); console.log('S02 '+JSON.stringify(await st()).slice(0,200)); }
/* ٣) إجابة صح */
s = await st();
const right = s.opts.find(o=>ANSN.includes(norm(o)));
if (right) { await page.evaluate(t=>{ const b=[...document.querySelectorAll('.ts-tile')].find(x=>(x.textContent||'').trim()===t); if(b)b.click(); }, right); await sleep(260); await shot('03-correct'); console.log('S03 '+JSON.stringify(await st()).slice(0,200)); }
/* ٤) كمّل لباقي الأسئلة لحد الآخر */
for (let i=0;i<10;i++){
  s = await st();
  if (s.btns.length && /التالي|كمّل|يلا/.test(s.btns.join(' '))) {
    await page.evaluate(()=>{ const b=[...document.querySelectorAll('.ts-btn')].pop(); if(b)b.click(); });
    await sleep(1100);
    s = await st();
  }
  const isLast = /٣ من ٣|من ٣/.test(s.prog) || /من\s*[٣3]/.test(s.prog);
  if (isLast) await shot('04-last');
  const opt = s.opts.find(o=>ANSN.includes(norm(o))) || s.opts[0];
  if (opt) { await page.evaluate((t)=>{ const n=(x)=>String(x||'').replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,'').replace(/[\s\u200f\u200e]/g,'').trim(); const b=[...document.querySelectorAll('.ts-tile')].find(x=>n(x.textContent)===n(t)); if(b)b.click(); }, opt); await sleep(1900); }
  const after = await st();
  if (!after.opts.length) break;
}
await sleep(1500);
await shot('05-result');
const res = await page.evaluate(()=>({ text:(document.body.innerText||'').replace(/\n+/g,' | ').slice(0,320), btns:[...document.querySelectorAll('button')].map(b=>(b.textContent||'').trim()).filter(Boolean).slice(0,6) }));
console.log('RESULT '+JSON.stringify(res).slice(0,420));
/* ٦) اللي بعده */
const clicked = await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/اللي بعده/.test(x.textContent||'')); if(b){b.click(); return (b.textContent||'').trim();} return null; });
await sleep(2200);
await shot('06-next');
console.log('NEXT clicked='+clicked+' hash='+await page.evaluate(()=>location.hash));
await br.close(); srv.kill();
