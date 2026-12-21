import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9251, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await page.evaluateOnNewDocument(() => {
  window.__sfx = []; window.__vib = []; window.__media = [];
  const t0 = () => Math.round(performance.now());
  let n = 0;
  const hook = () => {
    if (!window.Sound || !window.Sound.sfx || window.Sound.__hooked) return false;
    const sfx = window.Sound.sfx;
    Object.keys(sfx).forEach(k => { const f = sfx[k]; if (typeof f !== 'function') return; sfx[k] = function () { window.__sfx.push({ k, t: t0() }); return f.apply(this, arguments); }; });
    window.Sound.__hooked = true; return true;
  };
  const iv = setInterval(() => { if (hook()) clearInterval(iv); }, 50);
  try { const ov = navigator.vibrate && navigator.vibrate.bind(navigator); if (ov) navigator.vibrate = function (p) { window.__vib.push({ p: JSON.stringify(p), t: t0() }); return ov(p); }; } catch (e) {}
  const OP = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    const el = this, id = ++n, src = String(el.src || '').split('/').pop().split('?')[0];
    window.__media.push({ id, ev: 'play', src, t: t0() });
    el.addEventListener('ended', () => window.__media.push({ id, ev: 'ended', src, t: t0() }), { once: true });
    el.addEventListener('error', () => window.__media.push({ id, ev: 'error', src, t: t0() }), { once: true });
    return OP.apply(this, arguments);
  };
});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));}});
await sleep(600);
await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/دخول/.test(x.textContent||'')&&x.offsetParent); if(b)b.click();});
await sleep(1500);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل/.test(x.textContent||'')&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(1200);}
await sleep(1200);
/* --- ٠) صوت الدرس عند الفتح: لازم يكمّل --- */
await page.evaluate(()=>{ window.__media=[]; try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'} });
await sleep(6000);
const lessonAudio = await page.evaluate(()=>({ media: window.__media.slice(), cur: document.querySelector('.steps').__cur() }));
const lp = lessonAudio.media.filter(m=>/pre-let|pre-col|intro|word/i.test(m.src||''));
console.log('LESSONAUDIO ' + JSON.stringify({ plays: lp, all: lessonAudio.media.slice(0,6) }));
/* --- ١) البالون: الضغط على البالون الصح --- */
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}}); await sleep(2600);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();}); await sleep(2600);
const head = await page.evaluate(()=>((document.querySelector('.balloon-head')||{}).textContent||'').trim());
const target = (head.match(/«(.+?)»/)||[])[1] || '';
const clicked = await page.evaluate((tg)=>{
  const bs=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent);
  const right=bs.find(b=>(b.getAttribute('data-letter')||'').trim()===tg.trim());
  if(!right) return {err:'no-right', letters:bs.map(b=>b.getAttribute('data-letter')), tg};
  right.click(); return {clickedRight:(right.getAttribute('data-letter')||'').trim(), tg};
}, target);
await sleep(2500);
const after = await page.evaluate(()=>({ sfx: window.__sfx.slice(), vib: window.__vib.slice(), head: (document.querySelector('.balloon-head')||{}).textContent }));
console.log('BALLOON ' + JSON.stringify({ head, target, clicked, sfx: after.sfx, vib: after.vib, headAfter: after.head }));
await page.screenshot({path:'/downloads/audit-balloon-correct.png'});
/* بالون غلط: لازم softWrong يطلع، ومفيش هزة عامة */
await page.evaluate(()=>{ window.__sfx=[]; window.__vib=[]; });
await page.evaluate(()=>{
  const head=(document.querySelector('.balloon-head')||{}).textContent||'';
  const m=head.match(/«(.+?)»/); const tg=m?m[1]:'';
  const bs=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent);
  const wrong=bs.find(b=>(b.getAttribute('data-letter')||'').trim()!==tg.trim());
  if(wrong) wrong.click();
});
await sleep(2000);
const wrongRes = await page.evaluate(()=>({ sfx: window.__sfx.slice(), vib: window.__vib.slice(), head: (document.querySelector('.balloon-head')||{}).textContent }));
console.log('WRONGTAP ' + JSON.stringify(wrongRes));
/* --- ٢) قطع المدح: إتمام خطوة الكتابة في درس ألوان --- */
await page.evaluate(()=>{ window.__sfx=[]; window.__media=[]; try{App.go('#/dars/pre-colors/0')}catch(e){location.hash='#/dars/pre-colors/0'}}); await sleep(2600);
const pi = await page.evaluate(()=>[...document.querySelectorAll('.step-node')].findIndex(n=>n.querySelector('.colorpad')));
await page.evaluate((n)=>{const w=document.querySelector('.steps'); if(w&&w.__show)w.__show(n);}, pi); await sleep(1600);
await page.evaluate(()=>{const b=[...document.querySelectorAll('.cp-tile')].find(x=>/أَحْمَر/.test(x.getAttribute('aria-label')||'')); if(b)b.click();});
await sleep(600);
await page.evaluate(()=>{const b=document.querySelector('.mic-said'); if(b)b.click();});
await sleep(3000);
const praise = await page.evaluate(()=>({ media: window.__media.slice(), cur: document.querySelector('.steps').__cur(), done: document.querySelectorAll('.step-dot.is-done').length, next: (()=>{const b=[...document.querySelectorAll('.steps-foot .btn')].pop(); return b?{txt:(b.textContent||'').trim(),dis:!!b.disabled}:null;})() }));
console.log('PRAISE ' + JSON.stringify(praise));
/* --- ٣) الانتقال بعد الكتابة: لازم يستنى نهاية صوت المدح --- */
await page.evaluate(()=>{ window.__media=[]; try{App.go('#/dars/pre-skills/0')}catch(e){location.hash='#/dars/pre-skills/0'}}); await sleep(2600);
const wi = await page.evaluate(()=>[...document.querySelectorAll('.step-node')].findIndex(n=>n.querySelector('.tp-canvas')));
await page.evaluate((n)=>{const w=document.querySelector('.steps'); if(w&&w.__show)w.__show(n);}, wi); await sleep(1800);
const box = await page.evaluate((n)=>{const cv=[...document.querySelectorAll('.step-node')][n].querySelector('.tp-canvas'); const r=cv.getBoundingClientRect(); return {x:r.left+40,y:r.top+r.height/2,w:r.width};}, wi);
await page.mouse.move(box.x, box.y); await page.mouse.down();
for (let i=1;i<=24;i++){ await page.mouse.move(box.x+(box.w-80)*i/24, box.y+Math.sin(i/3)*8); await sleep(16); }
await page.mouse.up();
const tDraw = await page.evaluate(()=>Math.round(performance.now()));
const before = await page.evaluate(()=>({ cur: document.querySelector('.steps').__cur(), head: (document.querySelector('.step-node .step-h')||{}).textContent, heads: [...document.querySelectorAll('.step-node .step-h')].map(h=>(h.textContent||'').trim()) }));
console.log('BEFORE ' + JSON.stringify(before));
await sleep(6000);
const trans = await page.evaluate(()=>({ cur: document.querySelector('.steps').__cur(), media: window.__media.slice(), now: Math.round(performance.now()) }));
const pr = trans.media.filter(m=>/praise/.test(m.src));
const afterHeads = await page.evaluate(()=>[...document.querySelectorAll('.step-node .step-h')].map(h=>(h.textContent||'').trim()));
console.log('PRAISECUT ' + JSON.stringify({ tDraw, praise: pr.map(x=>x.ev+'@'+x.t), curAfter: trans.cur, headsAfter: afterHeads.slice(0, 9) }));
await br.close(); srv.kill();
