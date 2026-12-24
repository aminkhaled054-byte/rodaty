/* هل الدرس بيتقفل فعلًا من آخر خطوة؟ node tools/diag-finish.mjs pre-letters/0 ... */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9377, B='http://127.0.0.1:'+PORT;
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
  await page.evaluate(i=>{const w=document.querySelector('.steps'); if(w&&w.__show) w.__show(i);},n-1); await sleep(700);
  // ١) دوس أي زرار تخطي المايك
  const skip=await page.evaluate(()=>{const b=[...document.querySelectorAll('#app button')].filter(x=>x.offsetParent!==null).find(x=>/قلتها|تخطى|مش مسموح|بنكمّل/.test((x.textContent||'').trim())); if(b){b.click(); return (b.textContent||'').trim().slice(0,20);} return '—';});
  await sleep(900);
  // ٢) اضغط التالي/كمّل
  const nx=await page.evaluate(()=>{const b=[...document.querySelectorAll('#app button')].filter(x=>x.offsetParent!==null).find(x=>/التالي|كمّل|الدرس الجاي|خلصت|تمّ|تم/.test((x.textContent||'').trim())); if(!b) return {t:'—',d:null}; const t=(b.textContent||'').trim().slice(0,24), d=b.disabled; b.click(); return {t,d};});
  await sleep(1600);
  const after=await page.evaluate(()=>{
    const vis=e=>e&&e.offsetParent!==null;
    const txt=(document.querySelector('#app')||document.body).textContent.replace(/\s+/g,' ').trim();
    return {hash:location.hash.slice(0,40),
      cel:!!document.querySelector('.celebrate,.celebration,.confetti,[data-celebrate],.done-screen,.finish-screen'),
      finish:!!(document.querySelector('[data-finish]')&&vis(document.querySelector('[data-finish]'))),
      stars:document.querySelectorAll('.star.is-on,.star-on,.is-earned').length,
      head:txt.slice(0,110)};
  });
  console.log(`\n## ${route} · ${n} خطوة · تخطي:${skip} · زرار:${nx.t}${nx.d?'[مقفول قبل الدوس]':''}\nبعد الدوس: hash=${after.hash} · احتفال=${after.cel} · صندوق=${after.finish} · نجوم=${after.stars}\nنص: ${after.head}`);
  await page.screenshot({path:'/downloads/finish-'+route.replace(/\//g,'-')+'.png'});
}
await br.close(); srv.kill();
