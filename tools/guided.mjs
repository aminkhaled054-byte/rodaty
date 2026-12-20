import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9220, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2500); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/dars/pre-letters/0');
// وصل لخطوة الكتابة: دوس «دوس واسمع» ثم التالي
const click = async (txt)=> page.evaluate((t)=>{ const b=[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&x.textContent.trim().includes(t))[0]; if(!b) return false; b.click(); return true; }, txt);
console.log('listen', await click('اسمع'));
await sleep(7500);
console.log('next1', await page.evaluate(()=>{ const b=document.querySelector('button.btn.sun.wide.steps-next'); if(!b||b.disabled) return false; b.click(); return true; }));
await sleep(1200);
console.log('said', await click('قلتها'));
await sleep(400);
console.log('next2', await page.evaluate(()=>{ const b=document.querySelector('button.btn.sun.wide.steps-next'); if(!b||b.disabled) return false; b.click(); return true; }));
await sleep(1800);
const st = await page.evaluate(()=>{ const c=document.querySelector('.gt-canvas'); if(!c) return {canvas:null}; const r=c.getBoundingClientRect(); return {canvas:[Math.round(r.width),Math.round(r.height)], rect:[r.x,r.y], text:(document.querySelector('main')||{}).innerText.slice(0,60)}; });
console.log('state', JSON.stringify(st));
if (st.canvas) {
  const res = await page.evaluate(async ()=>{
    const cv=document.querySelector('.gt-canvas'); const r=cv.getBoundingClientRect();
    const LT=window.LT_STROKES||window.LetterTrace.strokes; const key=(window.LetterTrace&&LetterTrace.keyOf)?LetterTrace.keyOf('ا'):'ا';
    const strokes=LT[key]; if(!strokes) return {err:'no strokes'};
    const send=(type,x,y)=>cv.dispatchEvent(new PointerEvent(type,{clientX:x,clientY:y,bubbles:true,cancelable:true,pointerId:1,pointerType:'touch',isPrimary:true}));
    const u2p=(p)=>window.GuidedTrace? window.GuidedTrace.point(p) : [r.x+p[0]/100*r.width, r.y+p[1]/100*r.height];
    for (const s of strokes){
      const pts = s.dot ? [s.dot] : (s.pts||[]);
      if(!pts.length) continue;
      const [x0,y0]=u2p(pts[0]); send('pointerdown',x0,y0);
      for (const p of pts.slice(1)){ const [x,y]=u2p(p); send('pointermove',x,y); await new Promise(z=>setTimeout(z,12)); }
      const [xe,ye]=u2p(pts[pts.length-1]); send('pointerup',xe,ye);
      await new Promise(z=>setTimeout(z,120));
    }
    await new Promise(z=>setTimeout(z,600));
    const nb=document.querySelector('button.btn.sun.wide.steps-next');
    return {strokes:strokes.length, dbg: (window.GuidedTrace? window.GuidedTrace.state(): 'no api'), nextDisabled: nb? nb.disabled : 'none', text:(document.querySelector('main')||{}).innerText.slice(0,70)};
  });
  console.log('draw', JSON.stringify(res));
}
await br.close(); srv.kill();
