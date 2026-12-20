/* pass كامل لدرس الألف: خطوة ١→٥ في جلسة واحدة + فيديو ٣٦٠×٧٤٥ + لقطات للاحتفال */
import { spawn } from 'child_process';
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8991, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const OUT='/tmp/passframes'; fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1100);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required','--window-size=360,745']});
const page=await browser.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
const log=[];
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3000);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(700);}
/* سكرين كاست */
const cdp=await page.createCDPSession();
let n=0;
cdp.on('Page.screencastFrame', async f=>{ n++; fs.writeFileSync(OUT+'/f'+String(n).padStart(5,'0')+'.jpg', Buffer.from(f.data,'base64')); try{await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId});}catch(e){} });
await cdp.send('Page.startScreencast',{format:'jpeg',quality:65,maxWidth:360,maxHeight:745,everyNthFrame:2});
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(3200);
const dot=()=>page.evaluate(()=>{const d=document.querySelector('.step-dot.is-on'); return d?+d.dataset.step:null;});
const next=async(w=2400)=>{await page.evaluate(()=>{const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b)b.click();}); await sleep(w);};
log.push('start dot='+await dot());
/* ١ اسمع */
await sleep(2500); await next(1800);
log.push('after step1 dot='+await dot());
/* ٢ انطق: مش إجباري */
await sleep(2000);
/* خطوة النطق مقفولة لحد ما ASR يقبل أو «قلتها ✓» — بنضغط «قلتها» زي طفل */
await page.evaluate(()=>{const s=[...document.querySelectorAll('.mic-said')].filter(x=>x.offsetParent)[0]; if(s)s.click();});
await sleep(1200);
await next(1800);
log.push('after step2 dot='+await dot());
/* ٣ اكتب */
await sleep(1200);
const strokes=await page.evaluate(()=>{const h=[...document.querySelectorAll('*')].find(e=>e.__pts&&e.__count); if(!h)return null; const c=h.__count(); const a=[]; for(let k=0;k<c;k++)a.push(h.__pts(k)); return {c,a};});
if(strokes){ for(let k=0;k<strokes.c;k++){ const pts=strokes.a[k]; await page.evaluate(async (pts)=>{
  const host=[...document.querySelectorAll('*')].find(e=>e.__pts&&e.__count); const cv=host.querySelector('canvas')||host;
  const pe=(t,x,y)=>new PointerEvent(t,{bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,pointerId:1,pointerType:'touch',isPrimary:true,buttons:1,pressure:0.5});
  cv.dispatchEvent(pe('pointerdown',pts[0][0],pts[0][1]));
  for(let i=1;i<pts.length;i++){ cv.dispatchEvent(pe('pointermove',pts[i][0],pts[i][1])); await new Promise(r=>setTimeout(r,14)); }
  cv.dispatchEvent(pe('pointerup',pts[pts.length-1][0],pts[pts.length-1][1]));
  await new Promise(r=>setTimeout(r,300));
}, pts); await sleep(700);
  if(k===0){ const g=await page.evaluate(()=>{const n=document.querySelector('.steps-next'); const l=document.querySelector('.steps-lock'); const cv=document.querySelector('.gt-canvas')||document.querySelector('canvas[data-progress]'); return {nextDisabled:!!(n&&n.disabled), lock:(l&&l.textContent||'').trim(), prog:cv?cv.getAttribute('data-progress'):null};}); log.push('GATE_AFTER_STROKE1 '+JSON.stringify(g)); }
} }
log.push('trace strokes='+(strokes?strokes.c:0));
const gateMid=await page.evaluate(()=>{const n=document.querySelector('.steps-next'); const l=document.querySelector('.steps-lock'); const cv=document.querySelector('.gt-canvas,canvas[data-progress]'); return {nextDisabled:!!(n&&n.disabled), lock:(l&&l.textContent||'').trim(), prog:cv?cv.getAttribute('data-progress'):null};});
log.push('GATE_MID '+JSON.stringify(gateMid));
await sleep(800); await next(2200);
log.push('after step3 dot='+await dot());
/* ٤ العب: بالونات + صور */
async function step4(){
  for(let i=0;i<40;i++){
    const r=await page.evaluate(()=>{
      const bs=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent&&!b.classList.contains('is-done'));
      const opts=[...document.querySelectorAll('.opt')].filter(b=>b.offsetParent&&!b.disabled);
      const pics=[...document.querySelectorAll('.ge-pic')].filter(b=>b.offsetParent&&b.isConnected);
      if(document.querySelector('.cel-overlay')) return {act:'celeb'};
      if(bs.length){ const t=(window.__lessonGame||{}).target; const hit=bs.find(b=>(b.getAttribute('data-letter')||b.textContent.trim())===t)||bs[0]; hit.click(); return {act:'balloon'}; }
      if(opts.length){
        const h=document.querySelector('.ge-host[data-target]'); const tg=h?h.getAttribute('data-target'):null;
        const hasPic=opts.some(o=>!!o.querySelector('img'));
        let hit=null;
        if(hasPic){
          /* جولة صور: الصح = الصورة اللي كلمتها بتبدأ بحرف السؤال */
          const bl=(c)=>(window.baseLetter?window.baseLetter(c):c);
          const wantKeys=(window.WORD_KEY?Object.keys(window.WORD_KEY).filter(L=>bl(L)===bl(tg)).map(L=>window.WORD_KEY[L]):[]);
          hit=opts.find(o=>{const im=o.querySelector('img'); if(!im) return false; const m=(im.getAttribute('src')||'').match(/word-([a-z0-9]+)-600/); return !!(m&&wantKeys.indexOf(m[1])>=0);});
        } else {
          hit=opts.find(o=>(o.textContent||'').trim()===tg);
        }
        hit=hit||opts[0]; hit.click();
        return {act:'opt'};
      }
      if(pics.length){ const h=document.querySelector('.ge-host[data-target]'); const t=h?h.getAttribute('data-target'):null; const want=(t&&window.wordImg)?window.wordImg(t):null; const hit=(want&&pics.find(p=>{const im=p.querySelector('img'); return im&&im.getAttribute('src')===want;}))||pics[0]; try{hit.click();}catch(e){} return {act:'pic'}; }
      return {act:'none'};
    });
    if(r.dbg) console.log('OPTDBG '+JSON.stringify(r.dbg));
    if(r.act==='celeb') return 'celeb';
    if(r.act==='none'){ await sleep(1200); if(await page.evaluate(()=>!!document.querySelector('.cel-overlay'))) return 'celeb'; }
    await sleep(1500);
  }
  return 'timeout';
}
const g1=await step4();
log.push('game phase1 -> '+g1+' dot='+await dot());
await page.screenshot({path:'test-artifacts/pass-step4-celeb.png'});
await sleep(1200);
/* «كمّل» في كارت الاحتفال */
for(let k=0;k<4;k++){
  const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('.celeb-go')].find(x=>x.offsetParent); if(b){b.click(); return true;} return false;});
  if(!c) break;
  await sleep(2200);
  if(await dot()===5) break;
}
await sleep(1200);
if(await dot()===4){ await page.evaluate(()=>{const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent&&!x.disabled); if(b)b.click();}); await sleep(2400); }
log.push('after play dot='+await dot());
/* ٥ مراجعة */
await sleep(1500);
let rvLog=[];
for(let q=0;q<5;q++){
  const r=await page.evaluate(()=>{
    if(document.querySelector('.cel-overlay')) return 'celeb';
    const card=[...document.querySelectorAll('.quiz-q')].filter(x=>x.offsetParent)[0];
    if(card){ const ans=card.getAttribute('data-answer'); const o=[...card.querySelectorAll('.quiz-o')].filter(x=>x.offsetParent);
      if(o.length){ const hit=o.find(x=>(x.textContent||'').trim()===ans)||o[0]; hit.click(); return 'quiz:'+(hit.textContent||'').trim(); } }
    const r2=[...document.querySelectorAll('.rv-opt')].filter(x=>x.offsetParent);
    if(r2.length){ const hit=r2.find(x=>(x.textContent||'').trim()==='أ')||r2[0]; hit.click(); return 'rv:'+(hit.textContent||'').trim(); }
    return 'none';
  });
  rvLog.push(r);
  if(r==='celeb') break;
  await sleep(1900);
}
/* «كمّل» في كارت نهاية الاختبار */
for(let k=0;k<3;k++){
  const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('.celeb-go')].find(x=>x.offsetParent); if(b){b.click(); return true;} return false;});
  if(!c) break;
  await sleep(2200);
  if(await dot()!==5) break;
}
log.push('step5 '+rvLog.join(' > '));
await sleep(1200);
await page.screenshot({path:'test-artifacts/pass-step5.png'});
await sleep(2200);
await page.screenshot({path:'test-artifacts/pass-end.png'});
log.push('end dot='+await dot());
await cdp.send('Page.stopScreencast'); await sleep(600);
await browser.close(); srv.kill();
console.log(log.join('\n'));
console.log('frames='+n);
