/* الكبسولة فين والحرف فين — أرقام */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10451';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const W=+(process.argv[2]||360), H=+(process.argv[3]||640);
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(700);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(2600);
await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
await sleep(7500);
for(let i=0;i<5;i++){
  const vis=await p.evaluate(()=>{const g=document.querySelector('.fl-game'); return !!(g&&g.offsetParent&&g.getBoundingClientRect().height>20);});
  if(vis) break;
  await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); await sleep(1300);
  const cv=await p.evaluate(()=>{const c=[...document.querySelectorAll('.gt-canvas')].find(x=>x.offsetParent); if(!c) return null; c.scrollIntoView({block:'center'}); const r=c.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height};});
  if(cv){ try{ await p.mouse.move(cv.x+8,cv.y+8); await p.mouse.down();
    for(let y=cv.y+8;y<Math.min(cv.y+cv.h-8,820);y+=7){ for(let x=cv.x+8;x<cv.x+cv.w-8;x+=7){await p.mouse.move(x,y);} for(let x=cv.x+cv.w-8;x>cv.x+8;x-=7){await p.mouse.move(x,y);} }
    await p.mouse.up(); }catch(eM){} await sleep(900); }
}
await p.setViewport({width:W,height:H,isMobile:true,hasTouch:true}); await sleep(1800);
const d=await p.evaluate(()=>{
  const out=[];
  document.querySelectorAll('.fl-card').forEach(c=>{
    const w=c.querySelector('.fl-word'); const cr=c.getBoundingClientRect();
    const node=w.firstChild; const rng=document.createRange();
    const txt=node.textContent; const hits=[...c.querySelectorAll('.fl-hit')].map(h=>{const q=h.getBoundingClientRect();return [Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)];});
    // كل مستطيلات الحرف المقصود
    const rects=[];
    if(node.nodeType===3){
      for(let i=0;i<txt.length;i++){ rng.setStart(node,i); rng.setEnd(node,i+1); const rs=[...rng.getClientRects()]; if(rs.length){const q=rs[0]; rects.push([txt[i],Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)]);} }
    }
    out.push({word:txt, card:[Math.round(cr.left),Math.round(cr.top),Math.round(cr.width),Math.round(cr.height)], wordBox:[Math.round(w.getBoundingClientRect().left),Math.round(w.getBoundingClientRect().top),Math.round(w.getBoundingClientRect().width)], perChar:rects, hits});
  });
  return out;
});
console.log(JSON.stringify(d,null,0));
await p.screenshot({path:`/tmp/fl6-${W}x${H}.png`});
await br.close(); srv.kill(); process.exit(0);
