/* مسح كل دروس حروف KG1: عدد الخطوات + صفحة الكتاب + التعدية على كل خطوة.
   الاستخدام: node tools/verify-all-letters.mjs [from] [to]   (فهارس) */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const CHROME='/opt/google/chrome/chrome', PORT=9341, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const from=+(process.argv[2]||0), to=+(process.argv[3]||33);
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:791});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2300);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(500);}
const out=[];
for(let i=from;i<Math.min(to,33);i++){
  await page.evaluate(i=>{location.hash='#/dars/kg1-ar-letters/'+i;},i); await sleep(2600);
  const r=await page.evaluate(async()=>{
    const w=document.querySelector('.steps');
    const n=w&&w.__count?w.__count():document.querySelectorAll('.step-card').length;
    const lv=(CURRICULUM.find(l=>l.id==='kg1')||{}).subjects[0].books[0];
    const L=(lv.lessons||[])[+location.hash.split('/').pop()]||{};
    let maxOverV=0,maxOverH=0,docX=0,book=null,heads=[];
    for(let k=0;k<n;k++){
      if(w&&w.__show) w.__show(k);
      await new Promise(z=>setTimeout(z,260));
      const card=[...document.querySelectorAll('.step-card')].find(x=>x.offsetParent);
      heads.push(card?(card.querySelector('.step-h')||{}).textContent:null);
      [...document.querySelectorAll('#app *')].filter(e=>e.offsetParent).forEach(e=>{const b=e.getBoundingClientRect(); if(b.width<2||b.height<2)return; if(b.bottom>window.innerHeight+1)maxOverV=Math.max(maxOverV,Math.round(b.bottom-window.innerHeight)); if(b.right>window.innerWidth+1)maxOverH=Math.max(maxOverH,Math.round(b.right-window.innerWidth));});
      docX=Math.max(docX, document.documentElement.scrollWidth-window.innerWidth);
      const bp=card?card.querySelector('.book-page img'):null;
      if(bp) book={src:(bp.currentSrc||bp.src).split('/').pop(), nat:bp.naturalWidth};
    }
    return {id:L.id, title:L.title, letter:L.letter, n, maxOverV, maxOverH, docX, book, heads};
  });
  out.push(r);
  console.log(`${i} ${r.id} ${r.title} · ${r.n} خطوات · overV ${r.maxOverV} · overH ${r.maxOverH} · docX ${r.docX} · book ${r.book?r.book.src+' ('+r.book.nat+')':'—'}`);
}
fs.writeFileSync('/tmp/letters-'+(process.argv[2]||0)+'.json', JSON.stringify(out,null,1));
await br.close(); srv.kill();
