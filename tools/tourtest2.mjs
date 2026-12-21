import puppeteer from 'puppeteer-core';
import fs from 'fs';
const CHROME='/opt/google/chrome/chrome', B='https://hamza.187-127-85-232.sslip.io';
const OUT='/downloads/rodaty-cron/repo/tour/pre-alef';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1});
await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){}
  window.__aud=[];
  const P=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){ const src=String(this.currentSrc||this.src||'').split('/').pop(); const p=P.apply(this,arguments);
    if(p&&p.then) p.then(()=>window.__aud.push({src,state:'playing',ok:true})).catch(e=>window.__aud.push({src,state:'blocked',ok:false,err:String(e&&e.name||e)}));
    else window.__aud.push({src,state:'playing',ok:true});
    return p; }; });
const data=[];
const state=()=>page.evaluate(()=>{
  const t=(document.body.innerText||'').replace(/\s+/g,' ');
  const m=/سؤال (\d+) من (\d+)/.exec(t);
  return { q:m?+m[1]:null, total:m?+m[2]:null, done:/جبت|نتيجة|نجومك في الامتحان|خلصت الامتحان/.test(t), t:t.slice(0,260),
    opts:[...document.querySelectorAll('.ts-opt')].filter(x=>x.offsetParent).map(x=>(x.textContent||'').trim().slice(0,12)),
    ovl:document.querySelectorAll('.cel-overlay').length, hash:location.hash, aud:(window.__aud||[]).slice(),
    ac:(function(){ try{ const C=window.AudioContext||window.webkitAudioContext; const c=window.__acx||(window.__acx=new C()); return c.state; }catch(e){ return 'err'; } })(),
    soundOn:(window.Sound&&Sound.isEnabled)?Sound.isEnabled():null };
});
async function snap(idx,title,note){ await sleep(700);
  const s=await state(); await page.screenshot({path:OUT+'/'+String(idx).padStart(2,'0')+'.png'});
  data.push({idx,title,note,...s}); console.log('S'+idx+' '+JSON.stringify({t:title,q:s.q,done:s.done,ovl:s.ovl,opts:s.opts}).slice(0,200)); }
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(5200);
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(2400);
await page.evaluate(()=>{ try{App.go('#/test/pre-let-0');}catch(e){} }); await sleep(3200);
await snap(10,'شاشة الاختبار — السؤال الأول','');
let idx=11, guard=0;
while(guard++<16){
  let s=await state();
  if(s.done) break;
  const before=s.q;
  // اقفل أي أوفرلاي احتفال
  if(s.ovl){ await page.evaluate(()=>{ const b=document.querySelector('.celeb-go'); if(b)b.click(); }); await sleep(1200); }
  const n=s.opts.length; if(!n){ await sleep(800); continue; }
  const pick=guard%n;
  await page.evaluate((k)=>{ const o=[...document.querySelectorAll('.ts-opt')].filter(x=>x.offsetParent); if(o[k])o[k].click(); }, pick);
  await sleep(1600);
  s=await state();
  if(s.done) break;
  if(s.q!==before){ await snap(idx++,'شاشة السؤال '+s.q+' من '+s.total,''); }
  else if(guard<=3){ await snap(idx++,'اختبار — رسالة محاولة تانية',''); }
}
await sleep(1200);
await snap(idx++,'شاشة نتيجة الاختبار','');
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].filter(x=>x.offsetParent).find(x=>/اللي بعده|التالي|كمّل|رجوع|الرئيسية/.test(x.textContent||'')); if(b)b.click(); });
await sleep(2200);
await snap(idx++,'الشاشة اللي بعد الاختبار','');
console.log('TOTAL '+data.length);
fs.writeFileSync('/downloads/rodaty-cron/repo/tools/tour-test.json',JSON.stringify({data},null,1));
await br.close();
