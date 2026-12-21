import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9315'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9315/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1600);
const ids=await p.evaluate(()=>{ const out=[]; (typeof CURRICULUM!=='undefined'?CURRICULUM:[]).forEach(lv=>{ if(lv.id!=='pre') return;
  (lv.subjects||[]).forEach(su=>{(su.books||[]).forEach(bk=>{(bk.lessons||[]).forEach(l=>out.push(l.id));});}); }); return out; });
console.log('IDS '+ids.length);
let mounted=0, finished=0, noBtn=0; const fails=[];
const PLAY_FULL = process.env.PLAYFULL==='1';
const A=+(process.env.SLICE_A||0), B=+(process.env.SLICE_B||ids.length);
for(const id of ids.slice(A,B)){
  await p.evaluate((i)=>{ location.hash='#/bridge/'+i; }, id);
  await sleep(700);
  const has=await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/العب اللعبة|لعبت اللعبة/.test(x.textContent||'')); if(!b) return false; b.click(); return true; });
  if(!has){ noBtn++; fails.push(id+':nobtn'); continue; }
  await sleep(650);
  const m=await p.evaluate(()=>{ const g=document.querySelector('.br-game'); return g? {kids:g.querySelectorAll('button,.ge-opt,.opt,canvas').length} : null; });
  if(m && m.kids>0) mounted++; else { fails.push(id+':nomount'); continue; }
  if(!PLAY_FULL){ continue; }
  // العب للآخر: دوس الإجابة الصح من بيانات اللعبة
  let done=false;
  for(let r=0;r<7 && !done;r++){
    const ans=await p.evaluate(()=>{ const g=document.querySelector('.br-game'); const t=(g?g.innerText:'');
      const m=/فين حرف «(.+?)»/.exec(t); if(m) return m[1];
      try { return (window.__lessonGame&&window.__lessonGame.data&&window.__lessonGame.data.answer)||null; } catch(e){ return null; } });
    await p.evaluate((ans)=>{ const g=document.querySelector('.br-game'); if(!g) return;
      const bs=[...g.querySelectorAll('button')].filter(x=>x.offsetParent);
      const t=bs.find(x=>(x.textContent||'').trim()===String(ans));
      if(t) t.click(); else if(bs[0]) bs[0].click(); }, ans);
    await sleep(430);
    done=await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/لعبت اللعبة/.test(x.textContent||'')); return !!b && b.offsetParent!==null; });
  }
  if(done) finished++; else fails.push(id+':notfinished');
}
console.log('RESULT '+JSON.stringify({slice:[A,B],total:ids.length, mounted, finished, noBtn, fails:fails.slice(0,10)}));
await br.close(); srv.kill();
