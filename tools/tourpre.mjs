import puppeteer from 'puppeteer-core';
import fs from 'fs';
import { spawn } from 'child_process';
const CHROME='/opt/google/chrome/chrome';
const B=process.env.BASE||'https://hamza.187-127-85-232.sslip.io';
const OUT='/downloads/rodaty-cron/repo/tour/pre-alef';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=process.env.BASE?spawn('python3',['-m','http.server','9302'],{cwd:process.cwd(),stdio:'ignore'}):null; if(srv) await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1});
await page.evaluateOnNewDocument(()=>{
  try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){}
  window.__aud=[];
  const O=window.Audio;
  window.Audio=function(src){ const a=new O(src); try{ window.__aud.push({src:String(src||'').split('/').pop(), at:Date.now(), state:'created', ok:null}); }catch(e){} return a; };
  window.Audio.prototype=O.prototype;
  const P=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){ const self=this; const src=String(self.currentSrc||self.src||'').split('/').pop();
    const p=P.apply(this,arguments);
    if(p&&p.then){ p.then(()=>{window.__aud.push({src,state:'playing',ok:true,at:Date.now()});}).catch(e=>{window.__aud.push({src,state:'blocked',ok:false,err:String(e&&e.name||e).slice(0,40),at:Date.now()});}); }
    else { window.__aud.push({src,state:'playing',ok:true,at:Date.now()}); }
    return p; };
  window.__acState=function(){ try{ const C=window.AudioContext||window.webkitAudioContext; const c=window.__acx||(window.__acx=new C()); return c.state; }catch(e){ return 'err'; } };
});
const shots=[]; const data=[];
async function snap(idx,title,note){
  await sleep(900);
  const info=await page.evaluate(()=>{
    const t=(s)=>{ const e=document.querySelector(s); return e?(e.textContent||'').replace(/\s+/g,' ').trim():''; };
    const nodes=[...document.querySelectorAll('.step-node')];
    const act=nodes.find(x=>x.offsetParent!==null)||null;
    const body=act||document.body;
    const stepH = act? ((act.querySelector('.step-h')||{}).textContent||'').replace(/\s+/g,' ').trim() : '';
    const btns=[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>(b.textContent||'').replace(/\s+/g,' ').trim()).filter(Boolean);
    const aud=window.__aud.slice();
    const ac=window.__acState();
    return { hash:location.hash, counter:t('.steps-lbl')||t('.stp-n'), stepH:t('.step-h'),
      text:(body.innerText||'').replace(/\s+/g,' ').slice(0,320), stepH, btns:btns.slice(0,10), aud, ac,
      soundOn:(window.Sound&&Sound.isEnabled)?Sound.isEnabled():null, stars:(window.App&&App.stars)?App.stars():null };
  });
  const file=OUT+'/'+String(idx).padStart(2,'0')+'.png';
  await page.screenshot({path:file,fullPage:false});
  data.push({idx,title,note,...info});
  console.log('S'+idx+' '+JSON.stringify({title,hash:info.hash,counter:info.counter,stepH:info.stepH,aud:info.aud.map(a=>a.state+':'+a.src).slice(-3),ac:info.ac,soundOn:info.soundOn}));
}
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(5200);
await snap(0,'البداية — اختيار الطفل','');
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); });
await sleep(2600);
await snap(1,'الرئيسية بعد اختيار الطفل','');
await page.evaluate(()=>{ try{App.go('#/dars/pre-letters/0');}catch(e){} }); await sleep(3600);
let len=await page.evaluate(()=>{ const w=document.querySelector('.steps'); return w&&w.__len?w.__len():0; });
let n=2;
for(let i=0;i<len;i++){
  await page.evaluate((i)=>{ const w=document.querySelector('.steps'); if(w&&w.__complete) w.__complete(i); }, i);
  await sleep(700);
  await snap(n++,'خطوة '+(i+1)+' من '+len,'');
  await page.evaluate(()=>{ const b=[...document.querySelectorAll('button.steps-next,.steps-next')].find(x=>x.offsetParent); if(b)b.click(); });
  await sleep(1800);
}
await snap(n++,'البطاقة الفاصلة','');
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/ابدأ الاختبار/.test(x.textContent||'')&&x.offsetParent); if(b)b.click(); });
await sleep(2200);
await snap(n++,'شاشة الاختبار — السؤال الأول','');
for(let q=0;q<7;q++){
  const st=await page.evaluate(()=>({hash:location.hash, q:(document.querySelector('.test-q,.tq,.q-text')||{}).textContent||'', opts:[...document.querySelectorAll('.test-opt,button.opt,.opt')].filter(x=>x.offsetParent).map(x=>(x.textContent||'').trim()), prog:(document.querySelector('.test-prog,.t-prog')||{}).textContent||''}));
  if(/result|نتيج|برافو|جبت/.test(st.hash+st.q)||(!st.opts.length&&q>1)){ await snap(n++,'شاشة نتيجة الاختبار',''); break; }
  await page.evaluate(()=>{ const o=[...document.querySelectorAll('.test-opt,button.opt,.opt')].filter(x=>x.offsetParent); if(o[0])o[0].click(); });
  await sleep(1500);
  await snap(n++, 'اختبار — '+((st.prog||'').replace(/\s+/g,' ').trim()||('سؤال '+(q+1))), '');
}
console.log('LEN '+len+' SHOTS '+data.length);
fs.writeFileSync('/downloads/rodaty-cron/repo/tools/tour-data.json', JSON.stringify({base:B,ver:'hamza-v629',len,data},null,1));
await br.close(); if(srv) srv.kill();
