import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9310'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){}
  window.__aud=[]; const P=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){ const src=String(this.currentSrc||this.src||'').split('/').pop(); window.__aud.push(src); return P.apply(this,arguments); }; });
await p.goto('http://127.0.0.1:9310/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1800);
await p.evaluate(()=>{ try{App.go('#/test/pre-let-0');}catch(e){} }); await sleep(3000);
// ابحث عن الإجابة الصح: جرّب كل اختيار واقرأ رسالة التأكيد
for(let a=0;a<3;a++){
  await p.evaluate(()=>{ window.__aud.length=0; });
  const before=await p.evaluate(()=>(document.body.innerText||'').slice(0,120));
  await p.evaluate((k)=>{ const o=[...document.querySelectorAll('.ts-opt')].filter(x=>x.offsetParent); if(o[k])o[k].click(); }, a);
  await sleep(1600);
  const r=await p.evaluate(()=>({ aud:window.__aud.slice(0,4), txt:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,90) }));
  const ok=/برافو/.test(r.txt);
  console.log('OPT'+a+' '+JSON.stringify({ok, praise:r.aud.filter(x=>/praise/.test(x))}));
  if(ok) break;
}
await br.close(); srv.kill();
