import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10321';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const measure = () => {
  const card=document.querySelector('.step-card:not([style*="display: none"])');
  const tab=document.getElementById('tabs');
  const tabTop=tab&&tab.getBoundingClientRect().height>4?tab.getBoundingClientRect().top:window.innerHeight;
  const hdr=document.querySelector('header,.app-head,#head,.topbar');
  const hdrBot=hdr?hdr.getBoundingClientRect().bottom:0;
  const next=document.querySelector('.steps-next');
  const els=[...document.querySelectorAll('.steps-body *, .step-card *')].filter(e=>{const q=e.getBoundingClientRect();return q.width>10&&q.height>10;});
  let empty=0,total=0,band=0,cur=0;
  for(let y=hdrBot;y<tabTop-4;y+=20){total++;const hit=els.some(e=>{const q=e.getBoundingClientRect();return q.top<=y+10&&q.bottom>=y+10&&q.width>10;});if(!hit){empty++;cur+=20;band=Math.max(band,cur);}else cur=0;}
  const imgs=[...document.querySelectorAll('.step-card img')].filter(i=>i.getBoundingClientRect().width>4).map(i=>[Math.round(i.getBoundingClientRect().width),Math.round(i.getBoundingClientRect().height),i.naturalWidth]);
  return {cardCls:card?card.className.replace('step-card ','').slice(0,40):null, cardH:card?Math.round(card.getBoundingClientRect().height):null,
    imgs, emptyPct:Math.round(100*empty/Math.max(1,total)), maxBand:Math.round(band),
    nextTxt:next?next.textContent.trim().slice(0,14):null, nextDisabled:next?next.disabled:null};
};
for (const [W,H] of [[390,844],[1024,768]]){
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  await bootGuest(p,BASE); await sleep(1300);
  await p.evaluate(()=>{location.hash='#/dars/kg1-adab2/11';}); await sleep(2600);
  for (let st=1; st<=4; st++){
    const r=await p.evaluate(measure);
    console.log(`${W}x${H} step${st}`, JSON.stringify(r));
    await p.screenshot({path:`/tmp/st${st}-${W}.png`});
    // دوّس الزرار الأخضر لو موجود (يفتح الخطوة) ثم التالي
    await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide')].find(b=>b.getBoundingClientRect().height>10); if(g) g.click();});
    await sleep(1200);
    const moved=await p.evaluate(()=>{ const n=document.querySelector('.steps-next'); if(n&&!n.disabled){n.click(); return true;} return false; });
    if(!moved){ await sleep(9000); await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); }
    await sleep(1800);
  }
  await p.close();
}
await br.close(); srv.kill();
