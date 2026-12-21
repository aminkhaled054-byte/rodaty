import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9353'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(600);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,hasTouch:true,isMobile:true});
const cdp=await p.target().createCDPSession();
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9353/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(900);
for (const i of [11,12,13,14,15]) {
  await p.evaluate(k=>{ location.hash='#/dars/kg1-ar-letters/'+k; }, i); await sleep(1900);
  await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
  for(let k=0;k<2;k++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(700); }
  const ch=await p.evaluate(()=>window.__gch||'');
  const r=await p.evaluate(()=>{ const c=document.querySelector('.gt-canvas'); if(!c) return null; const q=c.getBoundingClientRect(); return {x:q.x,y:q.y,w:q.width}; });
  const g=await p.evaluate(()=>window.__guide||[]);
  if(!r||!g.length){ console.log(i, ch||'-', 'لا مسار'); continue; }
  let pts=g.map(o=>o.p), path=[];
  for(let k=1;k<pts.length;k++){ const P=pts[k-1],Q=pts[k]; const d=Math.hypot(Q[0]-P[0],Q[1]-P[1]); const n=Math.max(1,Math.round(d/4)); for(let j=0;j<n;j++) path.push([P[0]+(Q[0]-P[0])*j/n, P[1]+(Q[1]-P[1])*j/n]); }
  path.push(pts[pts.length-1]);
  const half=path.slice(0,Math.max(2,Math.floor(path.length*0.6)));
  const a=[r.x+half[0][0], r.y+half[0][1]];
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1],id:1}]});
  for(const it of half){ await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:r.x+it[0],y:r.y+it[1],id:1}]}); await sleep(6); }
  await sleep(250);
  const st=await p.evaluate(()=>({cov:window.__coveredCount||0, bar:(document.querySelector('.gt-bar-fill')||{}).style?document.querySelector('.gt-bar-fill').style.width:''}));
  await p.screenshot({path:'/downloads/tour/v688-'+i+'.png'});
  console.log(i, ch, st.cov+'/'+g.length, st.bar);
}
await br.close(); srv.kill();
