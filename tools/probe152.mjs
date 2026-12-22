import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10012';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});

// full-path swipe at three sizes (الشكل اللي الطفل بيعمله: من الهمزة لآخر العمود)
for (const [W,H] of [[390,844],[768,1024],[1440,900]]) {
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<600,hasTouch:true});
  await bootGuest(p,BASE);
  await p.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await sleep(3500);
  await p.evaluate(()=>{try{window.__lessonSteps.__show(2)}catch(e){}}); await sleep(2000);
  const path=await p.evaluate(()=>window.__gtPath?window.__gtPath():null);
  if(path){ await p.touchscreen.touchStart(path[0][0],path[0][1]);
    for(const q of path) await p.touchscreen.touchMove(q[0],q[1]);
    await p.touchscreen.touchEnd(); await sleep(500); }
  const st=await p.evaluate(()=>window.__gtState());
  const nxt=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي/.test(x.textContent));return b?!b.disabled:null});
  console.log(`STEP3_FULL ${W} prog=${st.prog} next=${nxt?'ENABLED':'locked'} S=${st.S} dots=${st.dots}`);
  await p.screenshot({path:`/tmp/final-step3-${W}.png`});
  await p.close();
}

// سؤال اسم الحرف: هل كليبات name-* متحمّلة قبل الضغطة؟
{
  const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  await p.evaluateOnNewDocument(()=>{ window.__aud=[]; const A=window.Audio;
    window.Audio=function(u){ try{ window.__aud.push({u:String(u||''), t:Math.round(performance.now())}); }catch(e){} return new A(u); };
    window.Audio.prototype=A.prototype; });
  await bootGuest(p,BASE); await sleep(1500);
  await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(4000);
  const click=async(re)=>{ await p.evaluate((src)=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>new RegExp(src).test(x.textContent)); if(b) b.click();},re); await sleep(2300); };
  await click('أَسَد'); await click('في الأول');
  const q=await p.evaluate(()=>(document.querySelector('.ts-p')||{}).textContent||'');
  const warmed=await p.evaluate(()=>window.__aud.map(a=>a.u.split('/').pop().split('?')[0]).slice(-12));
  await p.evaluate(()=>{window.__mark=window.__aud.length;});
  await click('بَاء');
  const out=await p.evaluate(()=>({createdDuringClick:window.__aud.slice(window.__mark).map(a=>a.u.split('/').pop().split('?')[0])}));
  console.log('NAMEQ', JSON.stringify(q));
  console.log('WARMED_BEFORE', JSON.stringify(warmed));
  console.log('CREATED_ON_CLICK', JSON.stringify(out.createdDuringClick));
  await p.screenshot({path:'/tmp/final-nameq-390.png'});
  await p.close();
}
await br.close(); srv.kill();
