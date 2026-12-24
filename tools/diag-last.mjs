/* آخر خطوة: إيه اللي بيخلّص الدرس؟ node tools/diag-last.mjs pre-letters/0 pre-colors/0 */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9375, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const routes=process.argv.slice(2);
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
for(let g=0;g<4;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return 1;} return 0;}); if(!c)break; await sleep(450);}
for(const route of routes){
  await page.goto(B+'/index.html?t='+Date.now()+'#/dars/'+route,{waitUntil:'domcontentloaded'}); await sleep(2400);
  const n=await page.evaluate(()=>{const w=document.querySelector('.steps'); return w&&w.__count?w.__count():document.querySelectorAll('.step-node').length;});
  await page.evaluate(i=>{const w=document.querySelector('.steps'); if(w&&w.__show) w.__show(i);},n-1); await sleep(600);
  const r=await page.evaluate(()=>{
    const f=document.querySelector('[data-finish]');
    const btns=[...document.querySelectorAll('#app button')].filter(b=>b.offsetParent!==null).map(b=>(b.textContent||'').trim().replace(/\s+/g,' ').slice(0,26)+(b.disabled?'[مقفول]':''));
    const nodes=[...document.querySelectorAll('.step-node')].filter(e=>e.offsetHeight>0);
    return {finishExists:!!f, finishVisible:!!(f&&f.offsetParent!==null), finishHTML:f?f.outerHTML.replace(/\s+/g,' ').slice(0,160):'—',
      btns, lastTxt:nodes[0]?(nodes[0].textContent||'').trim().replace(/\s+/g,' ').slice(0,90):'—'};
  });
  console.log(`\n## ${route} · ${n} خطوة\nfinishExists ${r.finishExists} finishVisible ${r.finishVisible}\nfinishHTML: ${r.finishHTML}\nbuttons: ${r.btns.join(' ‖ ')}\nlastStep: ${r.lastTxt}`);
  await page.screenshot({path:'/downloads/last-'+route.replace(/\//g,'-')+'.png'});
}
await br.close(); srv.kill();
