import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9352'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(600);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const letters=['ا','ء','ؤ','ئ','آ'];
const out=[];
for (const ch of letters) {
  const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,hasTouch:true,isMobile:true});
  const cdp=await p.target().createCDPSession();
  await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
  await p.goto('http://127.0.0.1:9352/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
  const ok=await p.evaluate(c=>{
    try{
      window.LT_STROKES = window.LT_STROKES || {};
      if(!window.LT_STROKES[c]) window.LT_STROKES[c] = [[[50,20],[50,80]]];
      var host=document.createElement('div'); host.id='devhost'; host.style.cssText='position:fixed;inset:0;background:#fff;z-index:99999;padding:10px';
      document.body.appendChild(host);
      window.__guide=null; window.__guideSrc='';
      var w=GuidedTrace({guide:c,title:'dev'}); host.appendChild(w);
      return true;
    }catch(e){ return String(e); }
  }, ch);
  await sleep(900);
  const g=await p.evaluate(()=>window.__guide||[]);
  const r=await p.evaluate(()=>{ const c=document.querySelector('.gt-canvas'); if(!c) return null; const q=c.getBoundingClientRect(); return {x:q.x,y:q.y,w:q.width}; });
  if(!r||!g.length){ console.log(ch,'لا مسار', String(ok).slice(0,60)); out.push({ch,n:0,cov:0}); await p.close(); continue; }
  let pts=g.map(o=>o.p), path=[];
  for(let k=1;k<pts.length;k++){ const P=pts[k-1],Q=pts[k]; const d=Math.hypot(Q[0]-P[0],Q[1]-P[1]); const n=Math.max(1,Math.round(d/4)); for(let j=0;j<n;j++) path.push([P[0]+(Q[0]-P[0])*j/n, P[1]+(Q[1]-P[1])*j/n]); }
  path.push(pts[pts.length-1]);
  const a=[r.x+path[0][0], r.y+path[0][1]];
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1],id:1}]});
  for(const it of path){ await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:r.x+it[0],y:r.y+it[1],id:1}]}); await sleep(6); }
  await sleep(250);
  const st=await p.evaluate(()=>({cov:window.__coveredCount||0, bar:(document.querySelector('.gt-bar-fill')||{}).style?document.querySelector('.gt-bar-fill').style.width:'', src:window.__guideSrc||''}));
  console.log(ch, st.src, st.cov+'/'+g.length, st.bar);
  out.push({ch,n:g.length,cov:st.cov,bar:st.bar});
  if(ch==='ء') await p.screenshot({path:'/downloads/tour/v688-hamza.png'});
  await p.close();
}
console.log('JSON', JSON.stringify(out));
await br.close(); srv.kill();
