import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9394'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,160)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('rodaty.srv.guest','1');}catch(e){}});
await p.goto('http://127.0.0.1:9394/game-sound.html?l=kg1-ar-let-02&u=kg1-ar-letters',{waitUntil:'load'}); await sleep(4000);
const res=await p.evaluate(async()=>{
  const out=[];
  const labels=()=>[...document.querySelectorAll('#labels .lbl')].filter(e=>e.style.display!=='none').map(e=>e.textContent);
  for(let i=0;i<10;i++){
    const d=window.__dbg();
    const shown=labels();
    const fishLetters=d.fish.filter(f=>!f.caught&&f.visible).map(f=>f.letter);
    out.push({target:d.target, shown, fishLetters, ok: shown.indexOf(d.target)>=0 && fishLetters.indexOf(d.target)>=0, match: shown.length===fishLetters.length && shown.every((s,k)=>s===fishLetters[k])});
    // اقتل الصح عشان ننتقل للجولة اللي بعدها
    const t=document.querySelectorAll('#labels .lbl');
    // نضغط على السمكة الصح بالكود
    const idx=fishLetters.indexOf(d.target);
    if(idx>=0){ const el=[...document.querySelectorAll('#labels .lbl')].filter(e=>e.style.display!=='none')[idx]; if(el){ const r=el.getBoundingClientRect(); el.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.x+r.width/2,clientY:r.y+r.height/2,bubbles:true})); } }
    // الضغط لازم يكون على الكانفس
    if(idx>=0){ const el=[...document.querySelectorAll('#labels .lbl')].filter(e=>e.style.display!=='none')[idx]; const r=el.getBoundingClientRect();
      const cv=document.getElementById('c'); cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.x+r.width/2,clientY:r.y+r.height/2,bubbles:true})); }
    await new Promise(r2=>setTimeout(r2,1600));
  }
  return out;
});
console.log(JSON.stringify(res,null,1).slice(0,2000));
await p.screenshot({path:'/downloads/tour/v708-hunt.png'});
await br.close(); srv.kill();
