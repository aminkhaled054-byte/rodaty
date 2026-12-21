import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9293, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const BOOK=process.argv[2]||'pre-numbers', FROM=+(process.argv[3]||0), TO=+(process.argv[4]||10), PAGES=3;
const AR='٠١٢٣٤٥٦٧٨٩';
const arNum=n=>String(n).replace(/[0-9]/g,d=>AR[+d]);
async function setup(){
  const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
  await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(3800);
  for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(800); }
  return page;
}
const read = p => p.evaluate(()=>{
  const d=document.querySelector('.step-dot.is-on');
  const nxt=[...document.querySelectorAll('button')].find(b=>/التالي/.test(b.textContent||'')&&b.offsetParent);
  const cards=[...document.querySelectorAll('.step-card')];
  const a=cards.find(c=>c.getBoundingClientRect().height>0&&getComputedStyle(c).display!=='none');
  return { dot:d?+d.getAttribute('data-step'):null, dots:document.querySelectorAll('.step-dot').length,
    next: nxt?{dis:nxt.disabled}:null,
    key: a&&a.__mountKey?a.__mountKey:null,
    round: a?(a.innerText||'').match(/جولة\s*([٠-٩0-9]+)/):null,
    target: a&&a.querySelector('.count-row')?a.querySelector('.count-row').getAttribute('data-n'):null };
});
async function runLesson(page, idx){
  await page.evaluate((r)=>{ try{ App.go(r); }catch(e){ location.hash=r; } }, `#/dars/${BOOK}/${idx}`);
  for(let w=0;w<10;w++){ const n=await page.evaluate(()=>document.querySelectorAll('.step-node').length); if(n>0)break; await sleep(350); }
  await sleep(600);
  let maxDot=1, stuck=null;
  for(let guard=0; guard<40; guard++){
    const st=await read(page); if(st.dot) maxDot=Math.max(maxDot,st.dot);
    if(st.dot && st.dots && st.dot>=st.dots) break;
    if(st.next && !st.next.dis){ await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent||'')&&x.offsetParent); if(b) b.click(); }); await sleep(1000); continue; }
    /* لعبة العدّ: الإجابة في data-n */
    const solved = await page.evaluate((tgt)=>{
      const cards=[...document.querySelectorAll('.step-card')];
      const a=cards.find(c=>c.getBoundingClientRect().height>0&&getComputedStyle(c).display!=='none');
      if(!a) return 'none';
      const skip=[...a.querySelectorAll('button')].find(b=>/كمّل ←|المايك مش|خلّصت الحرف|تخطى/.test((b.textContent||'').trim()));
      if(skip){ skip.click(); return 'skip'; }
      const row=a.querySelector('.count-row');
      const want=tgt||(row?row.getAttribute('data-n'):null);
      if(want){ const b=[...a.querySelectorAll('.ge-host button')].find(x=>(x.textContent||'').trim()===want); if(b){ b.click(); return 'count'; } }
      const g=[...a.querySelectorAll('.ge-host button')].filter(x=>!/اسمع|استمع|تاني|🔊/.test(x.textContent||''));
      if(g.length){ g[0].click(); return 'game'; }
      const cv=a.querySelector('.tp-canvas, canvas');
      if(cv){ const r=cv.getBoundingClientRect(); window.__db={x:r.x,y:r.y,w:r.width,h:r.height}; return 'draw'; }
      return 'none';
    }, st.target);
    if(solved==='draw'){ const b=await page.evaluate(()=>window.__db); if(b){ const x0=b.x+b.w*0.25,x1=b.x+b.w*0.75,y0=b.y+b.h*0.2,y1=b.y+b.h*0.8;
      await page.mouse.move(x0,y0); await page.mouse.down(); for(let q=0;q<=12;q++){ const yy=y0+(y1-y0)*q/12; await page.mouse.move(x0,yy); await page.mouse.move(x1,yy); await sleep(9); } await page.mouse.up(); } }
    if(solved==='none'){ stuck=st.dot; break; }
    await sleep(800);
    const st2=await read(page); if(st2.dot&&st2.dot>maxDot) maxDot=st2.dot;
  }
  const fin=await read(page);
  const done=!!(fin.dot&&fin.dots&&fin.dot>=fin.dots);
  return {idx, steps:fin.dots, reached:maxDot, done, stuck:done?null:(stuck||fin.dot)};
}
const pages=[await setup()]; for(let i=1;i<PAGES;i++) pages.push(await setup());
const rows=[];
await Promise.all(pages.map(async (page,pi)=>{
  for(let k=FROM+pi;k<TO;k+=PAGES){ const r=await runLesson(page,k); rows.push(r); console.log('P '+JSON.stringify(r)); }
}));
console.log('SUM '+JSON.stringify({book:BOOK, checked:rows.length, end:rows.filter(r=>r.done).length, stuck:rows.filter(r=>!r.done).map(r=>'#'+r.idx+'@'+r.stuck)}));
await br.close(); srv.kill();
