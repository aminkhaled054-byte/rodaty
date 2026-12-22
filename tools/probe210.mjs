import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10331';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const [W,H] of [[390,844],[1024,768]]){
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  await bootGuest(p,BASE); await sleep(1300);
  await p.evaluate(()=>{location.hash='#/dars/kg1-adab2/11';}); await sleep(2600);
  for (let st=1; st<=4; st++){
    const r=await p.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const card=[...document.querySelectorAll('.steps-body > .step-card')].find(c=>c.getBoundingClientRect().height>1);
      const dots=document.querySelector('.steps-dots'); const next=document.querySelector('.steps-next');
      const tab=document.getElementById('tabs'); const tabTop=tab&&tab.getBoundingClientRect().height>4?tab.getBoundingClientRect().top:innerHeight;
      const hdr=document.querySelector('header,.app-head,#head,.topbar'); const hdrBot=hdr?hdr.getBoundingClientRect().bottom:0;
      const cb=card.getBoundingClientRect(); const db=dots?dots.getBoundingClientRect():null; const nb=next?next.getBoundingClientRect():null;
      res({card:[Math.round(cb.top),Math.round(cb.bottom),Math.round(cb.height)],
        gapAbove:Math.round(cb.top-(db?db.bottom:hdrBot)),
        gapBelow:Math.round((nb?nb.top:tabTop)-cb.bottom),
        dots:[db?Math.round(db.top):null,db?Math.round(db.bottom):null], nextTop:nb?Math.round(nb.top):null, tabTop:Math.round(tabTop)});
    }))));
    console.log(`${W}x${H} step${st}`, JSON.stringify(r));
    await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide')].find(b=>b.getBoundingClientRect().height>10); if(g) g.click();});
    await sleep(1200);
    const moved=await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled){n.click(); return true;} return false;});
    if(!moved){ await sleep(9000); await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); }
    await sleep(1600);
  }
  await p.close();
}
await br.close(); srv.kill();
