import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9316'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9316/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1600);
await p.evaluate(()=>{ location.hash='#/bridge/pre-let-0'; }); await sleep(900);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/العب اللعبة/.test(x.textContent||'')); if(b)b.click(); });
await sleep(1600);
const d1=await p.evaluate(()=>{ const g=document.querySelector('.br-game'); return { data:window.__lessonGame?window.__lessonGame.data:null,
  txt:(g?g.innerText:'').replace(/\s+/g,' ').slice(0,160), btns:[...(g?g.querySelectorAll('button'):[])].map(x=>(x.textContent||'').trim().slice(0,10)) }; });
console.log('GAME '+JSON.stringify(d1).slice(0,400));
for(let r=0;r<4;r++){
  await p.evaluate(()=>{ const g=document.querySelector('.br-game'); const bs=[...(g?g.querySelectorAll('button'):[])].filter(x=>x.offsetParent); const ans=(window.__lessonGame&&window.__lessonGame.data&&window.__lessonGame.data.answer)||'';
    const t=bs.find(x=>(x.textContent||'').trim()===String(ans)) || bs[0]; if(t)t.click(); });
  await sleep(1000);
  const st=await p.evaluate(()=>({ txt:(document.querySelector('.br-game')||{innerText:''}).innerText.replace(/\s+/g,' ').slice(0,90),
    play:(document.querySelector('.br-btn.play')||{}).textContent||'', vis:!!(document.querySelector('.br-btn.play')||{}).offsetParent }));
  console.log('R'+r+' '+JSON.stringify(st));
}
await br.close(); srv.kill();
