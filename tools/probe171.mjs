import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10031';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const [W,H] of [[1024,768],[1512,860],[390,844],[768,1366]]) {
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,90)));
  await bootGuest(p,BASE); await sleep(1300);
  // سؤال اسم الحرف (٣ خيارات نصية) — اللي كان بيتقص
  await p.evaluate(()=>{ const L=window.TEST_BANKS.kg1_ar.lessons.find(x=>x.lesson_id==='kg1-ar-let-01'); L.questions=[L.questions[2]]; });
  await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(3200);
  const before=await p.evaluate(()=>{
    const rr=o=>o.getBoundingClientRect();
    const opts=[...document.querySelectorAll('.ts-opt')];
    const tabs=document.getElementById('tabs');
    return {n:opts.length, lastBottom: opts.length?Math.round(Math.max(...opts.map(o=>rr(o).bottom))):null, tabsTop: tabs?Math.round(rr(tabs).top):null, vh:innerHeight};
  });
  await p.evaluate(()=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>/أَلِف/.test(x.textContent)); if(b) b.click();});
  await sleep(700);
  const after=await p.evaluate(()=>{
    const rr=o=>o.getBoundingClientRect();
    const fb=document.querySelector('.ts-fb');
    const tabs=document.getElementById('tabs');
    const opts=[...document.querySelectorAll('.ts-opt')];
    const tb=tabs?rr(tabs):null;
    const fbR=fb?rr(fb):null;
    const overlapFb = (fbR&&tb)? (!(fbR.right<tb.left||fbR.left>tb.right||fbR.bottom<tb.top||fbR.top>tb.bottom)) : false;
    const overlapOpt = (tb&&opts.length)? opts.some(o=>{const q=rr(o); return !(q.right<tb.left||q.left>tb.right||q.bottom<tb.top||q.top>tb.bottom);}) : false;
    return {fbBottom: fbR?Math.round(fbR.bottom):null, tabsTop: tb?Math.round(tb.top):null, overlapFb, overlapOpt, lastOptBottom: opts.length?Math.round(Math.max(...opts.map(o=>rr(o).bottom))):null};
  });
  console.log(`${W}x${H}`, JSON.stringify({before, after}));
  if(W===1024) await p.screenshot({path:'/tmp/test-1024-fit.png'});
  await p.close();
}
await br.close(); srv.kill();
