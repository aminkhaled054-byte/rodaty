import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10027';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const [W,H] of [[390,844],[768,1024],[1024,768],[1512,860]]) {
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,100)));
  await bootGuest(p,BASE); await sleep(1400);
  await p.evaluate(()=>{ const L=window.TEST_BANKS.kg1_ar.lessons.find(x=>x.lesson_id==='kg1-ar-let-01'); L.questions=[L.questions[0]]; });
  await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(3200);
  // نراقب الفقاعة كل ٤٠ مللي من أول الضغطة (قبل الحدث)
  await p.evaluate(()=>{
    window.__samples=[];
    const grab=()=>{const b=document.querySelector('.lk-bubble'); if(!b) return;
      const r=b.getBoundingClientRect();
      const opts=[...document.querySelectorAll('.ts-opt')].map(o=>o.getBoundingClientRect());
      const tabs=document.getElementById('tabs');
      const tb=tabs?tabs.getBoundingClientRect():null;
      let hit=0; opts.forEach(q=>{ if(!(r.right<q.left||r.left>q.right||r.bottom<q.top||r.top>q.bottom)) hit++; });
      let tabHit=0; if(tb&&tb.height>4&&!(r.right<tb.left||r.left>tb.right||r.bottom<tb.top||r.top>tb.bottom)) tabHit=1;
      window.__samples.push({t:Math.round(performance.now()), x:Math.round(r.x), y:Math.round(r.y), w:Math.round(r.width), op:getComputedStyle(b).opacity, hit, tabHit});};
    window.__iv=setInterval(grab,40);
  });
  await p.evaluate(()=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>/أَسَد/.test(x.textContent)); if(b) b.click();});
  await sleep(450);
  if(W===1024) await p.screenshot({path:'/tmp/praise-tab-1024.png'});
  await sleep(1200);
  const res=await p.evaluate(()=>{ clearInterval(window.__iv);
    const s=window.__samples.filter(z=>z.op>0.05);
    const steady=s.slice(-8);
    return {n:s.length, entryHits:s.filter(z=>z.hit>0).length, entryTab:s.filter(z=>z.tabHit>0).length,
      steadyTab:steady.filter(z=>z.tabHit>0).length,
      steadyHits:steady.filter(z=>z.hit>0).length,
      xRange:s.length?[Math.min(...s.map(z=>z.x)),Math.max(...s.map(z=>z.x))]:null,
      wRange:s.length?[Math.min(...s.map(z=>z.w)),Math.max(...s.map(z=>z.w))]:null};
  });
  console.log(`${W}x${H}`, JSON.stringify(res));
  if(W===1024) await p.screenshot({path:'/tmp/praise-1024.png'});
  await p.close();
}
await br.close(); srv.kill();
