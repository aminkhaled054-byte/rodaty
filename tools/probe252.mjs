/* خطوة «انطق الحرف» — شو فيها فعلاً على الشاشة */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10448';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream']});
const p=await br.newPage(); const W=+(process.argv[2]||390), H=+(process.argv[3]||844);
await p.setViewport({width:W,height:H,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(800);
const route=process.argv[2]||'#/dars/pre-letters/1';
await p.evaluate(h=>{location.hash=h;},route); await sleep(3000);
const dump=async()=>p.evaluate(()=>{
  const cards=[...document.querySelectorAll('.step-card')];
  return cards.map(c=>{
    const r=c.getBoundingClientRect();
    const vis=getComputedStyle(c).display!=='none' && r.height>0;
    const kids=[...c.children].map(k=>{const cs=getComputedStyle(k);const b=k.getBoundingClientRect();
      return {cls:(k.className||'').toString().slice(0,30), disp:cs.display, w:Math.round(b.width), h:Math.round(b.height), txt:(k.textContent||'').replace(/\s+/g,' ').slice(0,26)};});
    return {head:(c.querySelector('.step-h')||{}).textContent||'', vis, h:Math.round(r.height), kids};
  });
});
console.log('STEP1', JSON.stringify(await dump()));
// دوس التالي لحد ما نوصل خطوة «انطق»
for(let i=0;i<4;i++){
  const ok=await p.evaluate(()=>{const b=document.querySelector('.steps-next'); if(!b) return 'no-next'; if(b.disabled) return 'disabled'; b.click(); return 'clicked';});
  await sleep(1600);
  const cards=await dump();
  const cur=cards.filter(c=>c.vis);
  if(cur.length && /انطق/.test(cur[0].head||'')){ const g=await p.evaluate(()=>{const c=[...document.querySelectorAll('.step-card')].find(x=>x.getBoundingClientRect().height>20);const r=c.getBoundingClientRect();const f=document.querySelector('.steps-foot');const ft=f?f.getBoundingClientRect().top:innerHeight;const tab=document.getElementById('tabs');const tt=tab&&tab.getBoundingClientRect().height>4?tab.getBoundingClientRect().top:innerHeight;return {cardTop:Math.round(r.top),cardBottom:Math.round(r.bottom),footTop:Math.round(ft),tabTop:Math.round(tt),gapBelowCard:Math.round(Math.min(ft,tt)-r.bottom),vh:innerHeight};}); console.log('MIC-STEP', JSON.stringify(cur[0]), 'GAP', JSON.stringify(g)); break; }
  if(i===3) console.log('LAST', JSON.stringify(cards.filter(c=>c.vis)));
}
await p.screenshot({path:'/tmp/micstep-390.png'});
await br.close(); srv.kill(); process.exit(0);
