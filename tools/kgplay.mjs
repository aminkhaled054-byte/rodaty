import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9289, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4500);
for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(1000); }
const lessons = await page.evaluate(()=>{ const out=[]; (function walk(n){ if(!n||typeof n!=='object')return; if(Array.isArray(n)){n.forEach(walk);return;}
  if(n.books){ n.books.forEach(b=>{ if(/^pre-/.test(b.id||'')) (b.lessons||[]).forEach((l,i)=>out.push({book:b.id, idx:i, id:l.id})); }); }
  Object.keys(n).forEach(k=>{ if(k!=='books') walk(n[k]); }); })((typeof CURRICULUM!=='undefined')?CURRICULUM:null); return out; });
const from=+(process.argv[2]||0), to=+(process.argv[3]||lessons.length);
const read = () => page.evaluate(()=>{
  const d=document.querySelector('.step-dot.is-on');
  const nxt=[...document.querySelectorAll('button')].find(b=>/التالي/.test(b.textContent||'')&&b.offsetParent);
  const cards=[...document.querySelectorAll('.step-card')];
  const active=cards.find(c=>c.getBoundingClientRect().height>0 && getComputedStyle(c).display!=='none');
  return { dot: d?+d.getAttribute('data-step'):null, dots: document.querySelectorAll('.step-dot').length,
    next: nxt?{dis:nxt.disabled, cls:nxt.className, lock:/lock/.test(nxt.className)}:null,
    key: active&&active.__mountKey?active.__mountKey:null,
    btns: active?[...active.querySelectorAll('.ge-host button')].map(b=>(b.textContent||'').trim()).filter(Boolean).length:0 };
});
const rows=[];
for (let k=from;k<Math.min(to,lessons.length);k++){
  const L=lessons[k];
  await page.evaluate((r)=>{ try{ App.go(r); }catch(e){ location.hash=r; } }, `#/dars/${L.book}/${L.idx}`);
  let ok=false; for(let w=0;w<10;w++){ const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0){ok=true;break;} await sleep(400); }
  await sleep(900);
  let maxDot=1, stuckAt=null, playedGame=false, stepsTotal=0;
  for (let guard=0; guard<22; guard++){
    const st=await read(); stepsTotal=st.dots||stepsTotal;
    if (st.dot) maxDot=Math.max(maxDot, st.dot);
    if (st.dot && st.dot>=st.dots) break;                 /* آخر خطوة */
    if (st.next && !st.next.dis) { await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b) b.click(); }); await sleep(1400); continue; }
    /* مقفول: نجرّب اللي الخطوة عايزاه — تخطي المايك، رسم، ولا لعب لعبة */
    const clicked = await page.evaluate(()=>{
      const cards=[...document.querySelectorAll('.step-card')];
      const act=cards.find(c=>c.getBoundingClientRect().height>0&&getComputedStyle(c).display!=='none');
      if(!act) return 'none';
      const skip=[...act.querySelectorAll('button')].find(b=>/كمّل ←|المايك مش|خلّصت الحرف|تخطى|كمّل/.test((b.textContent||'').trim())&&!/التالي/.test(b.textContent||''));
      if(skip){ skip.click(); return 'skip'; }
      const btns=[...act.querySelectorAll('.ge-host button')].filter(b=>!/اسمع|استمع|تاني|🔊/.test(b.textContent||''));
      if(btns.length){ btns[0].click(); return 'game'; }
      const cv=act.querySelector('.tp-canvas, canvas');
      if(cv){ const r=cv.getBoundingClientRect(); window.__drawBox={x:r.x,y:r.y,w:r.width,h:r.height}; return 'draw'; }
      const any=[...act.querySelectorAll('button')].filter(b=>!/التالي/.test(b.textContent||''));
      if(any.length){ any[0].click(); return 'any'; }
      return 'none';
    });
    if (clicked==='draw') {
      const b = await page.evaluate(()=>window.__drawBox);
      if (b) { const x0=b.x+b.w*0.25,x1=b.x+b.w*0.75,y0=b.y+b.h*0.2,y1=b.y+b.h*0.8;
        await page.mouse.move(x0,y0); await page.mouse.down();
        for(let q=0;q<=16;q++){ const yy=y0+(y1-y0)*q/16; await page.mouse.move(x0,yy); await page.mouse.move(x1,yy); await sleep(12); }
        await page.mouse.up(); }
    }
    if (clicked==='game') playedGame=true;
    await sleep(1200);
    const st2=await read();
    if (st2.dot && st2.dot>maxDot) { maxDot=st2.dot; continue; }
    if (clicked==='none') { stuckAt=st.dot; break; }
    if (stuckAt===null) stuckAt=st.dot;
  }
  const fin=await read();
  const done = fin.dot && fin.dots && fin.dot>=fin.dots;
  rows.push({id:L.id, steps:fin.dots, reached:maxDot, done:!!done, stuckAt:done?null:stuckAt, playedGame});
  console.log('P ' + JSON.stringify(rows[rows.length-1]));
}
const doneN=rows.filter(r=>r.done).length;
console.log('SUM ' + JSON.stringify({checked:rows.length, reachedEnd:doneN, stuck:rows.filter(r=>!r.done).map(r=>r.id+'@'+r.stuckAt)}));
await br.close(); srv.kill();
