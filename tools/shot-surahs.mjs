import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9395, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2000);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(400);}
const names=['fatiha','ikhlas','falaq','nas'];
for(let i=0;i<4;i++){
  await page.evaluate(r=>{location.hash='#/dars/pre-quran/'+r;},i); await sleep(2400);
  /* المسار الحقيقي: دوس «التالي» مرتين بدل __show (اللي بينطّ ويسيب سكرول الخطوة اللي قبلها) */
  for(let k=0;k<2;k++){
    await page.evaluate(()=>{const vis=x=>x.offsetParent!==null; const b=[...document.querySelectorAll('.steps-next')].filter(vis)[0]; if(b&&!b.disabled)b.click();});
    await sleep(900);
  }
  const hdr=await page.evaluate(()=>{const h=[...document.querySelectorAll('.step-node .step-h')].filter(e=>e.offsetParent!==null)[0];
    const r=h?h.getBoundingClientRect():null; return {txt:h?h.textContent.trim().slice(0,18):'—', top:r?Math.round(r.top):-1};});
  console.log('  هيدر الخطوة:',hdr.txt,'top',hdr.top);
  await page.evaluate(()=>{window.scrollTo(0,0); const b=document.querySelector('.steps-body, .steps > div'); if(b)b.scrollTop=0;});
  await sleep(1500);
  const met=await page.evaluate(()=>{const H=innerHeight;
    let over=0,who='';
    [...document.querySelectorAll('#app *')].forEach(e=>{const b=e.getBoundingClientRect(); if(b.width<2||b.height<2)return;
      let inScroll=false, p=e.parentElement; while(p){const st=getComputedStyle(p); if(/auto|scroll/.test(st.overflowY)&&p.scrollHeight>p.clientHeight+2){inScroll=true;break;} p=p.parentElement;}
      if(inScroll)return; const o=Math.round(b.bottom-H); if(o>over){over=o;who=e.tagName.toLowerCase()+'.'+(e.className||'').toString().slice(0,24);}});
    const t=document.querySelector('.step-node .blk-verse .blk-txt');
    return {over,who,scroll:t?{ch:t.clientHeight,sh:t.scrollHeight}:null,
      ayahs:(t?t.innerText.split('\n').filter(x=>x.trim()).length:0)};});
  console.log(names[i],'overV',met.over,met.who||'', 'scroll',JSON.stringify(met.scroll),'اسطر',met.ayahs);
  await page.screenshot({path:'/downloads/surah-'+names[i]+'-top.png'});
  await page.evaluate(()=>{const n=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0)[0];
    const body=n&&n.parentElement; if(body) body.scrollTop=body.scrollHeight;
    const t=document.querySelector('.step-node .blk-verse .blk-txt'); if(t)t.scrollTop=t.scrollHeight;});
  await sleep(500);
  await page.screenshot({path:'/downloads/surah-'+names[i]+'-end.png'});
}
await br.close(); srv.kill();
