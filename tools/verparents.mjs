import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9306'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9306/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(2000);
const home=await p.evaluate(()=>({tag:document.getElementById('app-ver-tag'), bodyHas:/نسخة hamza/.test(document.body.innerText||'')}));
console.log('HOME '+JSON.stringify({tagPresent:!!home.tag, verTextOnScreen:home.bodyHas}));
await p.evaluate(()=>{ location.hash='#/parents'; }); await sleep(2600);
// حل بوابة الأهل (سؤال حساب) عشان نشوف لوحة الأبوين نفسها
const q=await p.evaluate(()=>{ const t=(document.body.innerText||''); const m=/(\d+)\s*×\s*(\d+)/.exec(t); return m?{a:+m[1],b:+m[2]}:null; });
if(q){ const ans=String(q.a*q.b);
  const ok=await p.evaluate((ans)=>{ const b=[...document.querySelectorAll('button,.opt,.pg-opt')].find(x=>x.offsetParent&&(x.textContent||'').trim()===ans); if(b){b.click();return true;} return false; }, ans);
  await sleep(2500);
  console.log('GATE '+JSON.stringify({a:q.a,b:q.b,ans,clicked:ok}));
}
const par2=await p.evaluate(()=>({ text:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,260), verLine:(document.querySelector('.ver-line')||{}).textContent||'' }));
console.log("PARENTS2 "+JSON.stringify({verLine:par2.verLine, hasVer:/نسخة hamza/.test(par2.text)}));
await p.screenshot({path:'/downloads/tour/parents-ver.png'});
await br.close(); srv.kill();
