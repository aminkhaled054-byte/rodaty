import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9291, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--disable-web-security']});
const from=+(process.argv[2]||0), to=+(process.argv[3]||38), PAGES=4;
async function setup(){
  const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
  await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4000);
  for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(900); }
  return page;
}
const p0=await setup();
const lessons = await p0.evaluate(()=>{ const out=[]; (function walk(n){ if(!n||typeof n!=='object')return; if(Array.isArray(n)){n.forEach(walk);return;}
  if(n.books){ n.books.forEach(b=>{ if(/^pre-/.test(b.id||'')) (b.lessons||[]).forEach((l,i)=>out.push({book:b.id, idx:i, id:l.id})); }); }
  Object.keys(n).forEach(k=>{ if(k!=='books') walk(n[k]); }); })((typeof CURRICULUM!=='undefined')?CURRICULUM:null); return out; });
const slice = lessons.slice(from,to);
const pages=[p0]; for(let i=1;i<PAGES;i++) pages.push(await setup());
const read = (page) => page.evaluate(()=>{
  const d=document.querySelector('.step-dot.is-on');
  const nxt=[...document.querySelectorAll('button')].find(b=>/التالي/.test(b.textContent||'')&&b.offsetParent);
  return { dot: d?+d.getAttribute('data-step'):null, dots: document.querySelectorAll('.step-dot').length,
    next: nxt?{dis:nxt.disabled, lock:/lock/.test(nxt.className)}:null };
});
async function runLesson(page, L){
  await page.evaluate((r)=>{ try{ App.go(r); }catch(e){ location.hash=r; } }, `#/dars/${L.book}/${L.idx}`);
  for(let w=0;w<10;w++){ const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(350); }
  await sleep(700);
  let maxDot=1, stuckAt=null;
  for (let guard=0; guard<20; guard++){
    const st=await read(page); if(st.dot) maxDot=Math.max(maxDot,st.dot);
    if (st.dot && st.dot>=st.dots) break;
    if (st.next && !st.next.dis) { await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b) b.click(); }); await sleep(1100); continue; }
    const act = await page.evaluate(()=>{
      const cards=[...document.querySelectorAll('.step-card')];
      const a=cards.find(c=>c.getBoundingClientRect().height>0&&getComputedStyle(c).display!=='none');
      if(!a) return 'none';
      const skip=[...a.querySelectorAll('button')].find(b=>/كمّل ←|المايك مش|خلّصت الحرف|تخطى/.test((b.textContent||'').trim()));
      if(skip){ skip.click(); return 'skip'; }
      const g=[...a.querySelectorAll('.ge-host button')].filter(b=>!/اسمع|استمع|تاني|🔊/.test(b.textContent||''));
      if(g.length){ g[0].click(); return 'game'; }
      const cv=a.querySelector('.tp-canvas, canvas');
      if(cv){ const r=cv.getBoundingClientRect(); window.__db={x:r.x,y:r.y,w:r.width,h:r.height}; return 'draw'; }
      const any=[...a.querySelectorAll('button')].filter(b=>!/التالي/.test(b.textContent||''));
      if(any.length){ any[0].click(); return 'any'; }
      return 'none';
    });
    if (act==='draw'){ const b=await page.evaluate(()=>window.__db); if(b){ const x0=b.x+b.w*0.25,x1=b.x+b.w*0.75,y0=b.y+b.h*0.2,y1=b.y+b.h*0.8;
      await page.mouse.move(x0,y0); await page.mouse.down();
      for(let q=0;q<=12;q++){ const yy=y0+(y1-y0)*q/12; await page.mouse.move(x0,yy); await page.mouse.move(x1,yy); await sleep(10); }
      await page.mouse.up(); } }
    if (act==='none'){ stuckAt=st.dot; break; }
    await sleep(1000);
    const st2=await read(page); if(st2.dot&&st2.dot>maxDot) maxDot=st2.dot;
  }
  const fin=await read(page);
  return { id:L.id, steps:fin.dots, reached:maxDot, done:!!(fin.dot&&fin.dots&&fin.dot>=fin.dots), stuckAt:(fin.dot&&fin.dots&&fin.dot>=fin.dots)?null:(stuckAt||fin.dot) };
}
const rows=[];
await Promise.all(pages.map(async (page, pi)=>{
  for (let k=pi;k<slice.length;k+=PAGES){
    const r = await runLesson(page, slice[k]);
    rows.push(r); console.log('P ' + JSON.stringify(r));
  }
}));
console.log('SUM ' + JSON.stringify({checked:rows.length, reachedEnd:rows.filter(r=>r.done).length, stuck:rows.filter(r=>!r.done).map(r=>r.id+'@'+r.stuckAt).sort()}));
await br.close(); srv.kill();
