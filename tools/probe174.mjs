import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10027';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const [W,H] of [[1024,768]]) {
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
      const top=document.querySelector('.ts-top');
      const tr=top?top.getBoundingClientRect():null;
      let topHit=0; if(tr&&tr.height>4&&!(r.right<tr.left||r.left>tr.right||r.bottom<tr.top||r.top>tr.bottom)) topHit=1;
      let tabHit=0; if(tb&&tb.height>4&&!(r.right<tb.left||r.left>tb.right||r.bottom<tb.top||r.top>tb.bottom)) tabHit=1;
      window.__samples.push({t:Math.round(performance.now()), x:Math.round(r.x), y:Math.round(r.y), w:Math.round(r.width), op:getComputedStyle(b).opacity, hit, tabHit, topHit, by:Math.round(r.y), topBottom:tr?Math.round(tr.bottom):0, btnOv:(()=>{const q=document.querySelector('.ts-q'); if(!q) return 0; let m=0; q.querySelectorAll('button').forEach(b=>{const br=b.getBoundingClientRect(); if(br.width<8) return; const ox=Math.min(r.right,br.right)-Math.max(r.left,br.left); const oy=Math.min(r.bottom,br.bottom)-Math.max(r.top,br.top); if(ox>0&&oy>0) m=Math.max(m,Math.round(Math.min(ox,oy)));}); return m;})(), btnName:(()=>{const q=document.querySelector('.ts-q'); if(!q) return null; const b=q.querySelector('button'); return b?b.className:null;})(), cardL:(()=>{const c=document.querySelector('.ts-q'); return c?Math.round(c.getBoundingClientRect().left):null;})(), cardR:(()=>{const c=document.querySelector('.ts-q'); return c?Math.round(c.getBoundingClientRect().right):null;})()});};
    window.__iv=setInterval(grab,40);
  });
  await p.evaluate(()=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>/أَسَد/.test(x.textContent)); if(b) b.click();});
  await sleep(450);
  if(W===1024) await p.screenshot({path:'/tmp/praise-hdr-1024.png'});
  await sleep(1200);
  const res=await p.evaluate(()=>{ clearInterval(window.__iv);
    const s=window.__samples.filter(z=>z.op>0.05);
    const steady=s.slice(-8);
    return {n:s.length, entryHits:s.filter(z=>z.hit>0).length, entryTab:s.filter(z=>z.tabHit>0).length,
      steadyTab:steady.filter(z=>z.tabHit>0).length,
      steadyHits:steady.filter(z=>z.hit>0).length, entryTop:s.filter(z=>z.topHit>0).length, steadyTop:steady.filter(z=>z.topHit>0).length, minY:s.length?Math.min(...s.map(z=>z.by)):null, maxY:s.length?Math.max(...s.map(z=>z.by)):null, topBottom:s.length?s[0].topBottom:0, cardTop:(()=>{const c=document.querySelector('.ts-card')||document.querySelector('.ts-opt'); return c?Math.round(c.getBoundingClientRect().top):null;})(),
      xRange:s.length?[Math.min(...s.map(z=>z.x)),Math.max(...s.map(z=>z.x))]:null, cardL:s.length?s[0].cardL:null, cardR:s.length?s[0].cardR:null, minGap:s.length?Math.min(...s.map(z=>z.x-(z.cardL||0))):null, outCard:s.filter(z=>z.cardL&&((z.x<z.cardL&&z.x+z.w>z.cardL+2)||(z.x<z.cardR-2&&z.x+z.w>z.cardR))).length, maxBtnOverlap:s.length?Math.max(...s.map(z=>z.btnOv||0)):null, btnName:s.length?s[0].btnName:null,
      wRange:s.length?[Math.min(...s.map(z=>z.w)),Math.max(...s.map(z=>z.w))]:null};
  });
  console.log(`${W}x${H}`, JSON.stringify(res));
  if(W===1024) await p.screenshot({path:'/tmp/praise-1024.png'});
  await p.close();
}
await br.close(); srv.kill();
