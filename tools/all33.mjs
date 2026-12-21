import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9346'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const rows=[];
const A=+process.argv[2], B=+process.argv[3];
for (let idx=A; idx<B; idx++) {
  const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,hasTouch:true,isMobile:true});
  const cdp=await p.target().createCDPSession();
  await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
  await p.goto('http://127.0.0.1:9346/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2300);
  await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1000);
  await p.evaluate(i=>{ location.hash='#/dars/pre-letters/'+i; }, idx); await sleep(2000);
  await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
  for(let i=0;i<2;i++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(800); }
  let r=null;
  try { r=await p.evaluate(()=>{ const c=document.querySelector('.gt-canvas'); if(!c) return null; const q=c.getBoundingClientRect(); return {x:q.x,y:q.y,w:q.width}; }); } catch(eR) { r=null; }
  if(!r){ rows.push({idx, ch:'-', cov:0, n:0, src:'none'}); console.log(idx,'— لا كانفس'); await p.close(); continue; }
  const g=await p.evaluate(()=>window.__guide||[]);
  const ch=await p.evaluate(()=>window.__gch||'');
  let pts=g.map(o=>o.p), path=[];
  for(let i=1;i<pts.length;i++){ const A=pts[i-1],B=pts[i]; const d=Math.hypot(B[0]-A[0],B[1]-A[1]); const n=Math.max(1,Math.round(d/4)); for(let j=0;j<n;j++) path.push([A[0]+(B[0]-A[0])*j/n, A[1]+(B[1]-A[1])*j/n]); }
  if(pts.length) path.push(pts[pts.length-1]);
  if(path.length){
    const a=[r.x+path[0][0], r.y+path[0][1]];
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1],id:1}]});
    for(const it of path){ await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:r.x+it[0],y:r.y+it[1],id:1}]}); await sleep(6); }
    await sleep(300);
  }
  const st=await p.evaluate(()=>({cov:window.__coveredCount||0, n:(window.__guide||[]).length, src:window.__guideSrc||'',
    hint:(document.querySelector('.trace-hint')||{}).textContent||'', lock:(document.querySelector('.lock,.stp-lock')||{}).textContent||''}));
  rows.push({idx, ch, ...st});
  console.log(idx, ch||'?', st.src, st.cov+'/'+st.n, JSON.stringify(st.lock).slice(0,40));
  await p.close();
}
await br.close(); srv.kill();
