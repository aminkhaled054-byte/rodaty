import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10026';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const [W,H] of [[1512,860],[1440,900],[390,844],[768,1024]]) {
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,100)));
  await bootGuest(p,BASE); await sleep(1400);
  await p.evaluate(()=>{ const L=window.TEST_BANKS.kg1_ar.lessons.find(x=>x.lesson_id==='kg1-ar-let-01'); L.questions=[L.questions[0]]; });
  await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(3500);
  await p.evaluate(()=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>/أَسَد/.test(x.textContent)); if(b) b.click();});
  await sleep(800);
  const r=await p.evaluate(()=>{
    const el=document.querySelector('.lk-bubble');
    const rr=o=>o?o.getBoundingClientRect():null;
    const pr=rr(el); const opts=[...document.querySelectorAll('.ts-opt')];
    const hit=pr?opts.filter(o=>{const q=rr(o);return !(pr.right<q.left||pr.left>q.right||pr.bottom<q.top||pr.top>q.bottom);}).length:0;
    return {praise: pr?{x:Math.round(pr.x),y:Math.round(pr.y),w:Math.round(pr.width),h:Math.round(pr.height)}:null,
            optTop: opts.length?Math.round(rr(opts[0]).top):null, optBottom: opts.length?Math.round(rr(opts[0]).bottom):null, overlaps:hit};
  });
  console.log(`${W}x${H}`, JSON.stringify(r));
  if(W===1512) await p.screenshot({path:'/tmp/praise-1512.png'});
  await p.close();
}
await br.close(); srv.kill();
