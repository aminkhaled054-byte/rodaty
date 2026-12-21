import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9325'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,hasTouch:true,isMobile:true});
const cdp=await p.target().createCDPSession();
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9325/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1500);
await p.evaluate(()=>{ location.hash='#/dars/pre-letters/0'; }); await sleep(3400);
// للخطوة ٣
await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete){w.__complete(0);w.__complete(1);} });
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); });
await sleep(900);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); });
await sleep(1800);
const pts=await p.evaluate(()=>{
  const cv=document.querySelector('.gt-canvas'); if(!cv) return null;
  const strokes=window.LT_STROKES||{}; const key='أ'; const arr=strokes[key]||[];
  const r=cv.getBoundingClientRect(); const S=Math.round(r.width);
  const box=S*0.96, ox=(S-box)/2, oy=(S-box)/2;
  let B={x:1e9,y:1e9,w:0,h:0}, x2=-1e9,y2=-1e9;
  arr.forEach(st=>{(st||[]).forEach(q=>{B.x=Math.min(B.x,q[0]);B.y=Math.min(B.y,q[1]);x2=Math.max(x2,q[0]);y2=Math.max(y2,q[1]);});});
  B.w=x2-B.x; B.h=y2-B.y;
  const kFit=Math.min((box*0.98-box*0.10)/B.w,(box*0.98-box*0.10)/B.h);
  const fx=ox+(box-B.w*kFit)/2-B.x*kFit, fy=oy+(box-B.h*kFit)/2-B.y*kFit;
  const out=[];
  arr.forEach(st=>{ const seg=[]; (st||[]).forEach(q=>{ seg.push([r.left+fx+q[0]*kFit, r.top+fy+q[1]*kFit]); }); if(seg.length) out.push(seg); });
  return out;
});
console.log('PTS '+(pts?pts.length:'none'));
if(pts && pts.length){
  for(const seg of pts){
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:seg[0][0],y:seg[0][1],id:1}]});
    for(let i=1;i<seg.length;i++){ await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:seg[i][0],y:seg[i][1],id:1}]}); await sleep(14); }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await sleep(350);
  }
  await sleep(2500);
  const st=await p.evaluate(()=>{ const nb=document.querySelector('.steps-next');
    return { nextEnabled:!!(nb&&!nb.disabled), hash:location.hash, txt:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,100) }; });
  console.log('AFTER '+JSON.stringify(st).slice(0,260));
}
await br.close(); srv.kill();
