/* مسح وظيفي لدروس التمهيدي: صوت · صفحة كتاب · صندوق «خلّصت» · «التالي».
   الاستخدام: node tools/verify-pre-functional.mjs [from] [to] */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const CHROME='/opt/google/chrome/chrome', PORT=9363, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const from=+(process.argv[2]||0), to=+(process.argv[3]||13);
const BOOKS=[['pre-letters',8],['pre-numbers',10],['pre-colors',6],['pre-skills',6],['pre-quran',4]];
const LIST=[]; BOOKS.forEach(([b,n])=>{ for(let i=0;i<n;i++) LIST.push([b,i]); });
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(450);}
const rows=[];
for(let k=from;k<Math.min(to,LIST.length);k++){
  const [book,idx]=LIST[k];
  await page.evaluate(()=>{window.__au=[]; if(!window.__auHook){window.__auHook=1; const op=Voice.play.bind(Voice); Voice.play=function(kk,o){window.__au.push('play:'+kk); return op(kk,o);};}});
  await page.evaluate(([b,i])=>{location.hash='#/dars/'+b+'/'+i;},[book,idx]); await sleep(2400);
  const r=await page.evaluate(async()=>{
    const w=document.querySelector('.steps');
    const n=w&&w.__count?w.__count():document.querySelectorAll('.step-card').length;
    const audio=window.__au.slice();
    let book=null, maxOver=0, boxEarly=false; const labels=[];
    for(let i=0;i<n;i++){
      if(w&&w.__show) w.__show(i);
      await new Promise(z=>setTimeout(z,180));
      {const cards=[...document.querySelectorAll('.step-card')].filter(c=>c.offsetParent!==null||c.offsetHeight);
       const c=cards.find(x=>x.classList.contains('is-on'))||cards[i];
       if(c){const h=c.querySelector('h2,h3,h4,.step-title,.st-title'); labels.push(((h?h.textContent:c.textContent)||'').trim().replace(/\s+/g,' ').slice(0,26));} else labels.push('—');}
      const bp=document.querySelector('.book-page img');
      if(bp) book={src:(bp.currentSrc||bp.src).split('/').pop(), nat:bp.naturalWidth};
      const box=document.querySelector('[data-finish]');
      if(box && box.offsetParent!==null && i<n-1) boxEarly=true;
      [...document.querySelectorAll('#app *')].filter(e=>e.offsetParent).forEach(e=>{const b=e.getBoundingClientRect(); if(b.width<2||b.height<2)return; if(b.bottom>window.innerHeight+1)maxOver=Math.max(maxOver,Math.round(b.bottom-window.innerHeight));});
    }
    return {n, audio:audio.slice(0,2), book, maxOver, boxEarly, labels};
  });
  rows.push({book,idx,...r});
  console.log(`${k} ${book}/${idx} · ${r.n} خطوة · صوت ${r.audio.join(',')||'—'} · كتاب ${r.book?r.book.src+'('+r.book.nat+')':'—'} · overV ${r.maxOver} · صندوق بدري ${r.boxEarly} · ${r.labels.map((x,i)=>(i+1)+')'+x).join(' | ')}`);
}
fs.writeFileSync('/tmp/pre-'+(process.argv[2]||0)+'.json', JSON.stringify(rows,null,1));
await br.close(); srv.kill();
