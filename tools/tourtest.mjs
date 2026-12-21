import puppeteer from 'puppeteer-core';
import fs from 'fs';
const CHROME='/opt/google/chrome/chrome';
const B='https://hamza.187-127-85-232.sslip.io';
const OUT='/downloads/rodaty-cron/repo/tour/pre-alef';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1});
await page.evaluateOnNewDocument(()=>{
  try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){}
  window.__aud=[];
  const P=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){ const src=String(this.currentSrc||this.src||'').split('/').pop(); const p=P.apply(this,arguments);
    if(p&&p.then) p.then(()=>window.__aud.push({src,state:'playing',ok:true})).catch(e=>window.__aud.push({src,state:'blocked',ok:false,err:String(e&&e.name||e)}));
    else window.__aud.push({src,state:'playing',ok:true});
    return p; };
});
const data=[];
async function snap(idx,title,note){
  await sleep(900);
  const info=await page.evaluate(()=>({hash:location.hash,
    text:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,340),
    btns:[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>(b.textContent||'').replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,10),
    prog:((document.querySelector('[class*=ts-]')||{}).textContent||'').replace(/\s+/g,' ').trim(),
    stars:(window.App&&App.stars)?App.stars():null}));
  await page.screenshot({path:OUT+'/'+String(idx).padStart(2,'0')+'.png'});
  data.push({idx,title,note,...info});
  console.log('S'+idx+' '+JSON.stringify({t:title,prog:info.prog,btns:info.btns.length,hash:info.hash}).slice(0,220));
}
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(5200);
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(2400);
await page.evaluate(()=>{ try{App.go('#/test/pre-let-0');}catch(e){} }); await sleep(3000);
await snap(7,'شاشة الاختبار — السؤال الأول','');
for(let q=0;q<3;q++){
  let done=false;
  for(let a=0;a<4 && !done;a++){
    const before=await page.evaluate(()=>({p:((document.querySelector('[class*=ts-]')||{}).textContent||'').trim(), t:(document.body.innerText||'').slice(0,200)}));
    await page.evaluate((a)=>{ const o=[...document.querySelectorAll('.ts-opt')].filter(x=>x.offsetParent); if(o[a])o[a].click(); }, a);
    await sleep(1500);
    const after=await page.evaluate(()=>({p:((document.querySelector('[class*=ts-]')||{}).textContent||'').trim(), t:(document.body.innerText||'').slice(0,200)}));
    if(after.p!==before.p || /برافو|جبت|نتيج/.test(after.t)) { done=true;
      if(a===0) await snap(7+q*2+1,'اختبار — إجابة صح على السؤال '+(q+1),'');
      else await snap(7+q*2+1,'اختبار — بعد إجابة غلط ومحاولة تانية (سؤال '+(q+1)+')','');
    }
  }
}
await sleep(2600);
await snap(13,'شاشة نتيجة الاختبار','');
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].filter(x=>x.offsetParent).find(x=>/اللي بعده|التالي|كمّل|رجوع/.test((x.textContent||''))); if(b)b.click(); });
await sleep(2400);
await snap(14,'الشاشة اللي بعد الاختبار','');
console.log('TOTAL '+data.length);
fs.writeFileSync('/downloads/rodaty-cron/repo/tools/tour-test.json',JSON.stringify({data},null,1));
await br.close();
