import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9326, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:695,deviceScaleFactor:1});
await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await sleep(4000);
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b) b.click(); });
await sleep(2400);
for (const step of [0,1]) {
  await page.evaluate(()=>{ try{App.go('#/dars/pre-letters/0');}catch(e){} });
  await sleep(2600);
  if (step===1) { await page.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__show) w.__show(1); }); await sleep(2000); }
  const cands = await page.evaluate(()=>{
    const out=[];
    document.querySelectorAll('body *').forEach(e=>{
      const cs=getComputedStyle(e), r=e.getBoundingClientRect();
      if (r.width<28||r.width>200||r.height<28) return;
      if (Math.abs(r.width-r.height)>8) return;
      const br=parseFloat(cs.borderRadius)||0;
      if (br < r.width/2 - 2) return;
      if (cs.display==='none'||cs.visibility==='hidden'||!e.offsetParent) return;
      const hasText=(e.textContent||'').trim().length>0;
      const hasSvg=!!e.querySelector('svg,img,canvas');
      if (!hasText && !hasSvg) out.push({cls:e.className, w:Math.round(r.width), h:Math.round(r.height), bg:cs.backgroundColor});
    });
    return out.slice(0,6);
  });
  console.log('STEP'+step+' EMPTY_CIRCLES '+JSON.stringify(cands).slice(0,400));
  await page.screenshot({path:`/downloads/tour/emptycircle-step${step}.png`});
}
await br.close(); srv.kill();
