import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10215';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
for (const [W,H] of [[390,844],[430,932],[768,1024],[1024,768],[1512,860]]) {
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  await bootGuest(p,BASE); await sleep(1300);
  await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
  const r=await p.evaluate(()=>{
    const scr=document.querySelector('.ts-screen');
    const kids=[...document.querySelectorAll('.ts-kid img')];
    const k=kids[0];
    const parts=[...scr.children].map(c=>c.getBoundingClientRect());
    const tab=document.getElementById('tabs');
    const hdr=document.querySelector('header, .app-head, #head, .topbar');
    const tabTop=tab&&tab.getBoundingClientRect().height>4?tab.getBoundingClientRect().top:window.innerHeight;
    const hdrBot=hdr?hdr.getBoundingClientRect().bottom:0;
    const top=Math.min(...parts.map(r=>r.top)), bot=Math.max(...parts.map(r=>r.bottom));
    // مسح صفوف 20px بين الهيدر والتاب بار: نسبة الصفوف الفاضية
    const cw=scr.getBoundingClientRect();
    const rowH=20; let empty=0,total=0,maxBand=0,cur=0;
    const items=[...scr.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().width>4&&e.getBoundingClientRect().height>4).map(e=>e.getBoundingClientRect());
    for(let y=hdrBot;y<tabTop-4;y+=rowH){ total++;
      const band={top:y,bottom:y+rowH};
      const any=items.some(b=>Math.min(b.bottom,band.bottom)-Math.max(b.top,band.top)>2);
      if(!any){empty++;cur+=rowH;maxBand=Math.max(maxBand,cur);} else cur=0;
    }
    return {mq:matchMedia('(max-height:780px)').matches, kidDisp:k?getComputedStyle(k.parentElement).display:'-', secH:Math.round(scr.getBoundingClientRect().height), kid:kids.length, kidNat:k?k.naturalWidth:0, kidH:k?Math.round(k.getBoundingClientRect().height):0,
      kidPos:k?getComputedStyle(k).position:'-', contentH:Math.round(bot-top),
      gapTop:Math.round(top-hdrBot), gapBot:Math.round(tabTop-bot),
      emptyPct:Math.round(100*empty/Math.max(1,total)), maxBand:Math.round(maxBand)};
  });
  console.log(`${W}x${H}`, JSON.stringify(r));
  if(W===390) await p.screenshot({path:'/tmp/tst-390.png'});
  if(W===1024) await p.screenshot({path:'/tmp/tst-1024.png'});
  await p.close();
}
await br.close(); srv.kill();
