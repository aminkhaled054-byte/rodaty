import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9344'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
for (const [idx,tag] of [[1,'b'],[0,'a']]) {
  const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:3,hasTouch:true,isMobile:true});
  const cdp=await p.target().createCDPSession();
  await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
  await p.goto('http://127.0.0.1:9344/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4000);
  await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1200);
  await p.evaluate(i=>{ location.hash='#/dars/pre-letters/'+i; }, idx); await sleep(3000);
  await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
  for(let i=0;i<2;i++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(900); }
  const r=await p.evaluate(()=>{ const c=document.querySelector('.gt-canvas').getBoundingClientRect(); return {x:c.x,y:c.y,w:c.width,h:c.height}; });
  const g=await p.evaluate(()=>window.__guide||[]);
  const k=1, toC=q=>[r.x+q[0]*k, r.y+q[1]*k];
  console.log('rect',JSON.stringify(r),'guide0',JSON.stringify(g[0]&&g[0].p));
  let pts=g.map(o=>o.p);
  let path=[]; for(let i=1;i<pts.length;i++){ const A=pts[i-1],B=pts[i]; const d=Math.hypot(B[0]-A[0],B[1]-A[1]); const n=Math.max(1,Math.round(d/4)); for(let j=0;j<n;j++) path.push([A[0]+(B[0]-A[0])*j/n, A[1]+(B[1]-A[1])*j/n]); }
  path.push(pts[pts.length-1]);
  const a=toC(path[0]);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1],id:1}]});
  const half=path.slice(0,Math.max(2,Math.floor(path.length*0.55)));
  for(const it of half){ const c=toC(it); await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:c[0],y:c[1],id:1}]}); await sleep(18); }
  await sleep(200);
  await p.screenshot({path:'/downloads/tour/v680-'+tag+'-mid.png'});
  const st=await p.evaluate(()=>({bar:(document.querySelector('.gt-bar-fill')||{}).style&&document.querySelector('.gt-bar-fill').style.width, lock:(document.querySelector('.trace-hint')||{}).textContent||'', step:(document.querySelector('.stp-n')||{}).textContent||''}));
  console.log(tag,'cov',await p.evaluate(()=>window.__coveredCount||0),'of',g.length, JSON.stringify(st));
  await p.close();
}
await br.close(); srv.kill();
