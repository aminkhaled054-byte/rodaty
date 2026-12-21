import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9311'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){}
  window.__aud=[]; const P=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){ const src=String(this.currentSrc||this.src||'').split('/').pop(); window.__aud.push(src); return P.apply(this,arguments); }; });
await p.goto('http://127.0.0.1:9311/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1800);
// (١) الكليبات الموجودة فعلًا
const keys=['ui-wrong','say-try-01-boy','say-try-03-girl','game-try-again'];
const idx=await p.evaluate(async (ks)=>{ const ix=await Voice.loadIndex(); return ks.map(k=>[k,!!ix[k]]); }, keys);
console.log('CLIPS '+JSON.stringify(idx));
// (٢) الاختبار: إجابة غلط → ui-wrong
await p.evaluate(()=>{ try{App.go('#/test/pre-let-0');}catch(e){} }); await sleep(2600);
let wrongPlayed=null;
for(let a=0;a<3;a++){
  await p.evaluate(()=>{ window.__aud.length=0; });
  await p.evaluate((k)=>{ const o=[...document.querySelectorAll('.ts-opt')].filter(x=>x.offsetParent); if(o[k])o[k].click(); }, a);
  await sleep(1300);
  const r=await p.evaluate(()=>({aud:window.__aud.slice(0,4), txt:(document.body.innerText||'').replace(/\s+/g,' ')}));
  if(/قربت|جرّب تاني|مش ده/.test(r.txt) && !/برافو/.test(r.txt)) { wrongPlayed=r.aud.filter(x=>/ui-wrong/.test(x)); break; }
}
console.log('WRONG '+JSON.stringify(wrongPlayed));
// (٣) فجوة KG1
await p.evaluate(()=>{ try{ App.state.grade='kg1'; App.state.curLevel='kg1'; }catch(e){} location.hash='#/ar'; }); await sleep(2600);
const gap=await p.evaluate(()=>{ const app=document.getElementById('app'); app.scrollTop=app.scrollHeight;
  const tabs=document.getElementById('tabs'); const cells=[...document.querySelectorAll('#app .cell')]; const last=cells[cells.length-1];
  return {gap:Math.round(tabs.getBoundingClientRect().top-last.getBoundingClientRect().bottom), cells:cells.length}; });
console.log('KG1GAP '+JSON.stringify(gap));
// (٤) البالونات في تاب الألعاب + ضغطة بره البالون
await p.evaluate(()=>{ location.hash='#/games'; }); await sleep(2500);
const opened=await p.evaluate(()=>{ const c=[...document.querySelectorAll('a,button,.g-card,.hub-card')].find(x=>/بالون/.test(x.textContent||'')); if(c){c.click(); return true;} return false; });
await sleep(3200);
const st=await p.evaluate(()=>({field:!!document.querySelector('.eng-field'), hint:(document.querySelector('.eng-hint,.eng-bub-txt')||{}).textContent||'', hash:location.hash}));
console.log('BALLOONS '+JSON.stringify({opened, ...st}));
if(st.field){
  const before=await p.evaluate(()=>(document.querySelector('.eng-hint,.eng-bub-txt')||{}).textContent||'');
  await p.evaluate(()=>{ const f=document.querySelector('.eng-field'); const r=f.getBoundingClientRect();
    f.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+6,clientY:r.top+6})); });
  await sleep(700);
  const after=await p.evaluate(()=>({hint:(document.querySelector('.eng-hint,.eng-bub-txt')||{}).textContent||'', aud:window.__aud.slice(-2)}));
  console.log('OUTSIDE '+JSON.stringify({before, after}));
}
await br.close(); srv.kill();
