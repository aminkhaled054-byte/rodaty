import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9342'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
async function run(lesson, mode){
  const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:3,hasTouch:true,isMobile:true});
  const cdp=await p.target().createCDPSession();
  await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
  await p.goto('http://127.0.0.1:9342/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4500);
  await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1400);
  await p.evaluate((n)=>{ location.hash='#/dars/pre-letters/'+n; }, lesson); await sleep(3000);
  await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
  for(let i=0;i<2;i++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(1000); }
  const r=await p.evaluate(()=>{ const c=document.querySelector('.gt-canvas'); if(!c) return null; const q=c.getBoundingClientRect(); return {x:q.x,y:q.y,w:q.width}; });
  const g=await p.evaluate(()=>window.__guide||null);
  if(!r||!g){ console.log('SKIP',lesson,mode); await p.close(); return; }
  const k=r.w/300, toC=q=>[r.x+q[0]*k, r.y+q[1]*k];
  let pts = g.map(o=>toC(o.p));
  if (mode==='dense') { const out=[]; for(let i=1;i<pts.length;i++){ const A=pts[i-1],B=pts[i]; const d=Math.hypot(B[0]-A[0],B[1]-A[1]); const n=Math.max(1,Math.round(d/5)); for(let j=0;j<n;j++) out.push([A[0]+(B[0]-A[0])*j/n, A[1]+(B[1]-A[1])*j/n]); } out.push(pts[pts.length-1]); pts=out; }
  const a=pts[0];
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1],id:1}]});
  for(const c of pts){ await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:c[0],y:c[1],id:1}]}); await sleep(20); }
  await p.screenshot({path:'/downloads/tour/v667-'+lesson+'-'+mode+'.png'});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await sleep(300);
  const cov=await p.evaluate(()=>window.__coveredCount||0);
  const inkOutside=await p.evaluate(()=>{ const cv=document.querySelector('.gt-canvas'); const x=cv.getContext('2d'); const W=cv.width,H=cv.height; const d=x.getImageData(0,0,W,H).data; let green=0; for(let i=0;i<d.length;i+=4){ if(d[i+1]>90 && d[i+1]>d[i]+25 && d[i+1]>d[i+2]+25) green++; } return green; });
  console.log('RES', lesson, mode, 'cov', cov+'/'+g.length, 'greenPx', inkOutside);
  await p.close();
}
for(const l of [0,1,3,6,7]) await run(l,'dense');

await br.close(); srv.kill();
