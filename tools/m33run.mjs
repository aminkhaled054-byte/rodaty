import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9347'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(600);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:420,height:1000,deviceScaleFactor:2,hasTouch:true,isMobile:true});
const cdp=await p.target().createCDPSession();
p.on('pageerror', e=>console.log('PAGEERROR', String(e).slice(0,160)));
p.on('console', m=>{ if(m.type()==='error') console.log('CONSOLE', m.text().slice(0,160)); });
await p.goto('http://127.0.0.1:9347/tools/m33.html',{waitUntil:'domcontentloaded'}); await sleep(1200);
const letters=await p.evaluate(()=>['ا','ء','ؤ','ئ','آ']);
const out=[];
for (const ch of letters) {
  const ok=await p.evaluate(c=>window.__mount(c), ch);
  await sleep(700);
  await p.evaluate(()=>{ const c=document.querySelector('.gt-canvas'); if(c) c.scrollIntoView({block:'center'}); });
  await sleep(200);
  const g=await p.evaluate(()=>window.__guide||[]);
  const r=await p.evaluate(()=>{ const c=document.querySelector('.gt-canvas'); if(!c) return null; const q=c.getBoundingClientRect(); return {x:q.x,y:q.y,w:q.width}; });
  if(!ok||!r||!g.length){ out.push({ch, n:0, cov:0, src:await p.evaluate(()=>window.__guideSrc||'')}); console.log(ch,'— لا مسار'); continue; }
  let pts=g.map(o=>o.p), path=[];
  for(let i=1;i<pts.length;i++){ const A=pts[i-1],B=pts[i]; const d=Math.hypot(B[0]-A[0],B[1]-A[1]); const n=Math.max(1,Math.round(d/4)); for(let j=0;j<n;j++) path.push([A[0]+(B[0]-A[0])*j/n, A[1]+(B[1]-A[1])*j/n]); }
  path.push(pts[pts.length-1]);
  const a=[r.x+path[0][0], r.y+path[0][1]];
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1],id:1}]});
  for(const it of path){ await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:r.x+it[0],y:r.y+it[1],id:1}]}); await sleep(4); }
  await sleep(200);
  const st=await p.evaluate(()=>({cov:window.__coveredCount||0, bar:(document.querySelector('.gt-bar-fill')||{}).style?document.querySelector('.gt-bar-fill').style.width:'', src:window.__guideSrc||''}));
  out.push({ch, n:g.length, cov:st.cov, bar:st.bar, src:st.src});
  console.log(ch, st.src, st.cov+'/'+g.length, st.bar);
}
console.log('JSON', JSON.stringify(out));
await br.close(); srv.kill();
