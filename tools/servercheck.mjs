import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const S='https://hamza.187-127-85-232.sslip.io';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,hasTouch:true,isMobile:true});
const cdp=await p.target().createCDPSession();
const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,80)));
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto(S+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(5200);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1800);
console.log('VER '+await p.evaluate(()=>document.querySelector('#app-ver-tag')?document.querySelector('#app-ver-tag').textContent:'notag'));
// شاشة الحروف
await p.evaluate(()=>{ location.hash='#/ar'; }); await sleep(2200);
console.log('AR '+JSON.stringify(await p.evaluate(()=>({title:(document.querySelector('#app .page-title')||{}).textContent||'', cells:document.querySelectorAll('#app .cell').length, sections:[...document.querySelectorAll('#app .section-title')].map(x=>x.textContent.trim())}))).slice(0,200));
// مسارات محتملة للتمهيدي
for(const r of ['#/pre','#/level/pre','#/books/pre','#/lessons/pre','#/dars/pre-letters/0']){
  await p.evaluate((x)=>{ location.hash=x; }, r); await sleep(1500);
  const info=await p.evaluate(()=>({hash:location.hash, t:(document.querySelector('#app .page-title')||document.querySelector('#app h1')||{}).textContent||'', body:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,80)}));
  console.log('ROUTE '+r+' -> '+JSON.stringify(info).slice(0,180));
}
// درس التمهيدي: ٣ خطوات + فاصل + لعبة + اختبار
await p.evaluate(()=>{ location.hash='#/dars/pre-letters/0'; }); await sleep(3200);
const steps=await p.evaluate(()=>{ const w=document.querySelector('.steps'); return {len:w&&w.__len?w.__len():0, heads:[...document.querySelectorAll('.step-node')].map(n=>{const h=n.querySelector('.step-h');return h?(h.textContent||'').trim():'';})}; });
console.log('STEPS '+JSON.stringify(steps).slice(0,200));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/قلتها/.test(x.textContent||'')&&x.offsetParent); if(b)b.click(); }); await sleep(600);
await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(800);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(1600);
const segs=await p.evaluate(()=>{
  const cv=document.querySelector('.gt-canvas'); if(!cv) return null;
  const strokes=window.LT_STROKES||{}; const key='أ'; const arr=strokes[key]||[]; if(!arr.length) return null;
  const r=cv.getBoundingClientRect(); const S2=Math.round(r.width); const box=S2*0.96, ox=(S2-box)/2, oy=(S2-box)/2;
  let B={x:1e9,y:1e9,w:0,h:0}, x2=-1e9,y2=-1e9;
  arr.forEach(st=>{(st||[]).forEach(q=>{B.x=Math.min(B.x,q[0]);B.y=Math.min(B.y,q[1]);x2=Math.max(x2,q[0]);y2=Math.max(y2,q[1]);});});
  B.w=x2-B.x;B.h=y2-B.y;
  const kFit=Math.min((box*0.98-box*0.10)/B.w,(box*0.98-box*0.10)/B.h);
  const fx=ox+(box-B.w*kFit)/2-B.x*kFit, fy=oy+(box-B.h*kFit)/2-B.y*kFit;
  const out=[]; arr.forEach(st=>{const seg=[];(st||[]).forEach(q=>seg.push([r.left+fx+q[0]*kFit,r.top+fy+q[1]*kFit])); if(seg.length)out.push(seg);}); return out; });
if(segs){ for(const seg of segs){ await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:seg[0][0],y:seg[0][1],id:1}]});
  for(let i=1;i<seg.length;i++){ await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:seg[i][0],y:seg[i][1],id:1}]}); await sleep(14);} 
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await sleep(350);} }
await sleep(2600);
console.log('AFTER-WRITE '+JSON.stringify(await p.evaluate(()=>({hash:location.hash, bridge:!!document.querySelector('.br-btn.play')}))).slice(0,160));
await p.evaluate(()=>{ const b=document.querySelector('.br-btn.play'); if(b)b.click(); }); await sleep(1600);
console.log('PLAY '+JSON.stringify(await p.evaluate(()=>{ const g=document.querySelector('.br-game'); return {n:(g?[...g.querySelectorAll('button')].filter(x=>x.offsetParent).length:0), txt:(g?g.innerText:'').replace(/\s+/g,' ').slice(0,60)}; })).slice(0,200));
console.log('ERRS '+JSON.stringify(errs.slice(0,2)));
await br.close();
