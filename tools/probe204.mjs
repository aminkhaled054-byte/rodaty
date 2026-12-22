import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10319';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const [W,H] of [[390,844],[1024,768]]){
  for (const [lesson,label] of [['kg1-adab2/12','no-image'],['kg1-adab2/11','with-image']]) {
    const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
    await bootGuest(p,BASE); await sleep(1300);
    await p.evaluate((l)=>{location.hash='#/dars/'+l;},lesson); await sleep(2600);
    const r=await p.evaluate(()=>{
      const card=document.querySelector('.step-listen');
      const pic=document.querySelector('.step-listen .step-pic');
      const tab=document.getElementById('tabs');
      const tabTop=tab&&tab.getBoundingClientRect().height>4?tab.getBoundingClientRect().top:window.innerHeight;
      const hdr=document.querySelector('header,.app-head,#head,.topbar');
      const hdrBot=hdr?hdr.getBoundingClientRect().bottom:0;
      const next=document.querySelector('.steps-next');
      const els=[...document.querySelectorAll('.steps-body *, .step-listen *')].filter(e=>{const q=e.getBoundingClientRect();return q.width>10&&q.height>10;});
      let empty=0,total=0,band=0,cur=0;
      for(let y=hdrBot;y<tabTop-4;y+=20){total++;const hit=els.some(e=>{const q=e.getBoundingClientRect();return q.top<=y+10&&q.bottom>=y+10&&q.width>10;});if(!hit){empty++;cur+=20;band=Math.max(band,cur);}else cur=0;}
      return {pic:pic?[Math.round(pic.getBoundingClientRect().width),Math.round(pic.getBoundingClientRect().height),pic.naturalWidth]:null,
        emptyPct:Math.round(100*empty/Math.max(1,total)),maxBand:Math.round(band),
        nextTop:next?Math.round(next.getBoundingClientRect().top):null, cardH:card?Math.round(card.getBoundingClientRect().height):null};
    });
    console.log(`${W}x${H} ${label}`, JSON.stringify(r));
    await p.screenshot({path:`/tmp/lis-${label}-${W}.png`});
    await p.close();
  }
}
await br.close(); srv.kill();
