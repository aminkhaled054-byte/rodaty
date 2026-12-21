import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9319'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){}
  window.__errs=[]; window.addEventListener('unhandledrejection',function(e){ try{ window.__errs.push(String((e.reason&&e.reason.stack)||e.reason).slice(0,300)); }catch(x){} }); });
await p.goto('http://127.0.0.1:9319/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1500);
await p.evaluate(()=>{ location.hash='#/bridge/pre-let-0'; }); await sleep(900);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/العب اللعبة/.test(x.textContent||'')); if(b)b.click(); });
for(let r=0;r<8;r++){
  await sleep(1400);
  const st=await p.evaluate(()=>{
    const g=document.querySelector('.br-game');
    const txt=(g?g.innerText:'').replace(/\s+/g,' ').trim();
    const nbtns=(g?[...g.querySelectorAll('button')].filter(x=>x.offsetParent):[]).length;
    const pb=document.querySelector('.br-btn.play');
    return {txt:txt.slice(0,70), nbtns, play:pb?(pb.textContent||'').trim():'', playVis:!!(pb&&pb.offsetParent), errs:(window.__errs||[]).slice(0,1)};
  });
  const ovl=await p.evaluate(()=>document.querySelectorAll('.cel-overlay').length);
  console.log('R'+r+' '+JSON.stringify({...st, ovl}).slice(0,280));
  if(ovl){ await p.evaluate(()=>{ const b=document.querySelector('.celeb-go'); if(b)b.click(); }); await sleep(900);
    const after=await p.evaluate(()=>{ const pb=document.querySelector('.br-btn.play'); return {play:pb?(pb.textContent||'').trim():'', vis:!!(pb&&pb.offsetParent), goVis:!!([...document.querySelectorAll('.br-btn')].find(x=>/ابدأ الاختبار/.test(x.textContent||''))||{}).offsetParent}; });
    console.log('  AFTER-CELEB '+JSON.stringify(after)); break; }
  if(st.playVis && /لعبت/.test(st.play)){ console.log('FINISHED'); break; }
  const want=(/فين حرف «(.+?)»/.exec(st.txt)||[])[1]||null;
  const c=await p.evaluate((want)=>{ const g=document.querySelector('.br-game'); if(!g) return 'nogame';
    const bs=[...g.querySelectorAll('button')].filter(x=>x.offsetParent);
    const t=want?bs.find(x=>(x.textContent||'').trim()===want):null;
    if(t){ t.click(); return 'ok:'+want; } return 'no:'+bs.map(x=>(x.textContent||'').trim().slice(0,4)).join(',')||'none'; }, want);
  console.log('  '+c);
}
await br.close(); srv.kill();
