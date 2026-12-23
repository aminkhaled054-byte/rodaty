/* صندوق «خلّصت»: لازم يفضل مخفي لحد آخر خطوة، ويظهر عندها بالعدد الصح.
   بنمرّ على الخطوات بإتمام حقيقي (__complete) زي ما الطفل بيعمل. */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9339, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const CASES=[['pre-letters','0'],['pre-skills','0'],['pre-numbers','1'],['kg1-ar-letters','0']];
let bad=0;
for(const [book,idx] of CASES){
  const page=await br.newPage(); await page.setViewport({width:360,height:791});
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2300);
  for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(500);}
  await page.evaluate(([b,i])=>{location.hash='#/dars/'+b+'/'+i;},[book,idx]); await sleep(3000);
  const res=await page.evaluate(async()=>{
    const w=document.querySelector('.steps');
    const n=w.__count?w.__count():document.querySelectorAll('.step-card').length;
    const out=[];
    for(let i=0;i<n;i++){
      if(w.__show) w.__show(i);
      if(w.__complete) w.__complete(i);
      await new Promise(z=>setTimeout(z,320));
      const box=document.querySelector('[data-finish]');
      out.push({i:i+1, vis: box? box.offsetParent!==null : false, txt: box&&box.querySelector('[data-finish-t]')?box.querySelector('[data-finish-t]').textContent.trim():null});
    }
    return {n, out};
  });
  const shownAt=res.out.filter(x=>x.vis).map(x=>x.i);
  const ok = shownAt.length===0 ? false : (shownAt.length===1 && shownAt[0]===res.n);
  if(!ok) bad++;
  console.log(`${book}/${idx} · ${res.n} خطوة · ظهر في: ${shownAt.length?shownAt.join(','):'ولا خطوة'} · النص: ${res.out.filter(x=>x.vis).map(x=>x.txt).join(' | ')||'—'} · ${ok?'PASS':'FAIL'}`);
  await page.close();
}
console.log('FAILs:', bad);
await br.close(); srv.kill();
