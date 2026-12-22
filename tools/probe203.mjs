import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10317';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const [W,H] of [[390,844],[1024,768]]){
  for (const st of [1,2,3,4]) {
    const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
    await bootGuest(p,BASE); await sleep(1300);
    await p.evaluate((s)=>{location.hash='#/dars/kg1-adab2/1'+s;},st); await sleep(2600);
    const r=await p.evaluate(()=>{
      const body=document.querySelector('.steps-body')||document.querySelector('.steps');
      const card=document.querySelector('.step-card');
      const title=(document.querySelector('.step-title,.steps h3,.step-card h3')||{}).textContent;
      const els=[...document.querySelectorAll('.steps-body *, .step-card *')].filter(e=>{const q=e.getBoundingClientRect(); return q.width>10&&q.height>10&&getComputedStyle(e).visibility!=='hidden';});
      let empty=0, maxBand=0, cur=0;
      if(body){ const b=body.getBoundingClientRect(); const rows=Math.round(b.height/20);
        for(let i=0;i<rows;i++){ const y=b.top+i*20+10;
          const hit=els.some(e=>{const q=e.getBoundingClientRect(); return q.top<=y&&q.bottom>=y&&q.width>10;});
          if(!hit){empty++;cur+=20;maxBand=Math.max(maxBand,cur);} else cur=0; }
        return {title:String(title||'').trim().slice(0,22), cardH:card?Math.round(card.getBoundingClientRect().height):null,
          emptyPct:Math.round(empty/Math.max(1,rows)*100), maxBand, imgs:[...document.querySelectorAll('.step-card img')].map(i=>[Math.round(i.getBoundingClientRect().width),Math.round(i.getBoundingClientRect().height),i.naturalWidth])};
      }
      return {title:String(title||'').trim().slice(0,22), cardH:null, emptyPct:-1, maxBand:-1, imgs:[]};
    });
    console.log(`${W}x${H} step${st}`, JSON.stringify(r));
    if(W===390||W===1024) await p.screenshot({path:`/tmp/step${st}-${W}.png`});
    await p.close();
  }
}
await br.close(); srv.kill();
