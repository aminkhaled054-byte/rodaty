import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9320'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){}
  window.__errs=[]; window.addEventListener('unhandledrejection',function(e){ try{ window.__errs.push(String((e.reason&&e.reason.stack)||e.reason).slice(0,200)); }catch(x){} }); });
await p.goto('http://127.0.0.1:9320/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1500);
const ids=await p.evaluate(()=>{ const out=[]; (typeof CURRICULUM!=='undefined'?CURRICULUM:[]).forEach(lv=>{ if(lv.id!=='pre') return;
  (lv.subjects||[]).forEach(su=>{(su.books||[]).forEach(bk=>{(bk.lessons||[]).forEach(l=>out.push(l.id));});}); }); return out; });
const A=+(process.env.SLICE_A||0), B=+(process.env.SLICE_B||ids.length);
let done=0; const fails=[];
for(const id of ids.slice(A,B)){
  await p.evaluate((i)=>{ location.hash='#/bridge/'+i; window.__errs=[]; }, id);
  await sleep(500);
  const ok=await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/العب اللعبة/.test(x.textContent||'')); if(!b) return false; b.click(); return true; });
  if(!ok){ fails.push(id+':nobtn'); continue; }
  let finished=false;
  for(let r=0;r<7 && !finished;r++){
    await sleep(1050);
    const ovl=await p.evaluate(()=>document.querySelectorAll('.cel-overlay').length);
    if(ovl){ await p.evaluate(()=>{ const b=document.querySelector('.celeb-go'); if(b)b.click(); }); await sleep(450); }
    const st=await p.evaluate(()=>{ const pb=document.querySelector('.br-btn.play'); const g=document.querySelector('.br-game');
      return { vis:!!(pb&&pb.offsetParent), txt:pb?(pb.textContent||'').trim():'', game:(g?g.innerText:'').replace(/\s+/g,' ').slice(0,60),
        btns:(g?[...g.querySelectorAll('button')].filter(x=>x.offsetParent):[]).map(x=>(x.textContent||'').trim().slice(0,4)) }; });
    if(st.vis && /لعبت/.test(st.txt)){ finished=true; break; }
    const want=(/فين حرف «(.+?)»/.exec(st.game)||[])[1]||null;
    await p.evaluate((want)=>{ const g=document.querySelector('.br-game'); if(!g) return;
      const bs=[...g.querySelectorAll('button')].filter(x=>x.offsetParent);
      const t=want?bs.find(x=>(x.textContent||'').trim()===want):null; if(t)t.click(); }, want);
  }
  if(finished) done++; else fails.push(id+':notfinished');
}
console.log('RESULT '+JSON.stringify({slice:[A,B], total:ids.length, finished:done, fails:fails.slice(0,8)}));
await br.close(); srv.kill();
