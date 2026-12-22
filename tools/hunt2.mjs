import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9395'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,160)));
await p.evaluateOnNewDocument(()=>{try{localStorage.setItem('rodaty.srv.guest','1');}catch(e){}});
await p.goto('http://127.0.0.1:9395/game-sound.html?l=kg1-ar-let-02&u=kg1-ar-letters',{waitUntil:'load'}); await sleep(4000);
const res=await p.evaluate(async()=>{
  const out=[];
  const labels=()=>[...document.querySelectorAll('#labels .lbl')].filter(e=>e.style.display!=='none').map(e=>e.textContent);
  for(let i=0;i<10;i++){
    let guard=0, d=window.__dbg();
    while((d.fish.filter(f=>!f.caught&&f.visible).length!==4) && guard++<40){ await new Promise(r=>setTimeout(r,150)); d=window.__dbg(); }
    const fishLetters=d.fish.filter(f=>!f.caught&&f.visible).map(f=>f.letter);
    const shown=labels();
    out.push({round:d.round,target:d.target,fish:fishLetters,shown,targetInFish:fishLetters.indexOf(d.target)>=0,targetShown:shown.indexOf(d.target)>=0,n:fishLetters.length});
    const idx=fishLetters.indexOf(d.target);
    const els=[...document.querySelectorAll('#labels .lbl')].filter(e=>e.style.display!=='none');
    if(idx>=0&&els[idx]){ const r=els[idx].getBoundingClientRect(); document.getElementById('c').dispatchEvent(new PointerEvent('pointerdown',{clientX:r.x+r.width/2,clientY:r.y+r.height/2,bubbles:true})); }
    await new Promise(r2=>setTimeout(r2,2000));
  }
  return out;
});
console.log(JSON.stringify(res));
await p.screenshot({path:'/downloads/tour/v708-hunt.png'});
await br.close(); srv.kill();
