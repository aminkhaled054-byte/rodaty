import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='https://aminkhaled054-byte.github.io/rodaty';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const id of ['kg1-ar-letters/2','kg1-ar-letters/5']) {
  const p=await br.newPage(); p.setDefaultNavigationTimeout(45000);
  await p.setViewport({width:360,height:640,isMobile:true,hasTouch:true});
  await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
  try{ await bootGuest(p,BASE); }catch(e){}
  await sleep(2200);
  await p.evaluate((h)=>{location.hash='#/dars/'+h;}, id).catch(()=>{}); await sleep(5200);
  const nx=async()=>{await p.evaluate(()=>{const bs=[...document.querySelectorAll('.steps-foot button, .steps-foot .btn')].filter(b=>b.offsetParent&&!b.disabled); const n=bs.find(b=>/التالي|خلّص|كمّل/.test(b.textContent)); if(n) n.click();}); await sleep(2200);};
  await nx(); await nx();
  const cv=await p.evaluate(()=>{const c=document.querySelector('.gt-canvas'); if(!c) return null; const q=c.getBoundingClientRect(); return {x:q.left,y:q.top,w:q.width,h:q.height};}).catch(()=>null);
  if(cv){ await p.mouse.move(cv.x+15,cv.y+15); await p.mouse.down(); let f=false;
    for(let yy=cv.y+15; yy<cv.y+cv.h-15; yy+=14){ await p.mouse.move(f?cv.x+15:cv.x+cv.w-15, yy, {steps:5}); f=!f; }
    await p.mouse.up(); await sleep(2300); }
  await nx(); await sleep(1200);
  const m=await p.evaluate(()=>{
    const R=e=>{if(!e) return null; const q=e.getBoundingClientRect(); return [Math.round(q.top),Math.round(q.bottom)];};
    const card=document.querySelector('.step-card.step-pos'); const box=document.querySelector('.fl-cards');
    const cs=[...document.querySelectorAll('.fl-card')].map(c=>{const q=c.getBoundingClientRect(); const w=c.querySelector('.fl-word'); const wq=w?w.getBoundingClientRect():null; return {t:(w?w.textContent:'').trim().slice(0,10), h:Math.round(q.height), w:Math.round(q.width), wordOverflow: wq?Math.round(Math.max(0,wq.right-q.right, q.left-wq.left)):null};});
    const last=cs.length; const lb=(()=>{const l=[...document.querySelectorAll('.fl-card')].pop(); return l?Math.round(l.getBoundingClientRect().bottom):0;})();
    return {head:[...document.querySelectorAll('.step-card')].filter(x=>x.getBoundingClientRect().height>20).map(x=>(x.querySelector('.step-h')||{}).textContent)[0], hidden:(box?box.scrollHeight-box.clientHeight:0), lastBottom:lb, cardBottom:R(card)?R(card)[1]:0, outside:Math.max(0,lb-(R(card)?R(card)[1]:0)), cards:cs};
  }).catch(e=>({err:String(e).slice(0,50)}));
  console.log(id+' '+JSON.stringify(m));
  await p.screenshot({path:'/tmp/oth-'+id.split('/')[1]+'.png'});
  await p.close();
}
await br.close(); process.exit(0);
