import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9996';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
// 3) الرجوع من قائمة الكتاب
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters';}); await sleep(2200);
const h0=await p.evaluate(()=>location.hash);
await p.evaluate(()=>document.getElementById('btn-back').click()); await sleep(1200);
console.log('BACK_FROM_BOOKLIST',h0,'->',await p.evaluate(()=>location.hash));
// 2) الشارة
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters';}); await sleep(2200);
const pins=await p.evaluate(()=>[...document.querySelectorAll('.dc-pin')].map(e=>{const c=e.closest('.dars-card');return (c&&c.querySelector('.dc-t')||{}).textContent||'?'}));
console.log('PINS',JSON.stringify(pins));
await p.screenshot({path:'/tmp/badge-390.png'});
// 1) العدّاد مع غلطة
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
const seq=[];
for(let i=0;i<3;i++){
  // غلطة أولًا في أول سؤال
  await p.evaluate(()=>{const q=document.querySelector('.ts-q');const opts=[...q.querySelectorAll('.ts-opt')].filter(o=>!o.disabled);
    const t=(document.querySelector('.ts-p')||{}).textContent||'';
    const right=/في آخرها/.test(t)?/قَرَأَ/:/في وسطها/.test(t)?/سَأَلَ/:/اسم الحرف/.test(t)?/أَلِف/:/في الأول/.test(t)?/في الأول/:/أَسَد/;
    const w=opts.find(o=>!right.test(o.innerText))||opts[0]; if(w)w.click();});
  await sleep(1400);
  seq.push(await p.evaluate(()=>({counter:(document.getElementById('star-count')||{}).textContent})));
  await p.evaluate(()=>{const q=document.querySelector('.ts-q');if(!q)return;const opts=[...q.querySelectorAll('.ts-opt')].filter(o=>!o.disabled);if(opts[0])opts[0].click();});
  await sleep(1500);
  seq.push(await p.evaluate(()=>({counter:(document.getElementById('star-count')||{}).textContent})));
}
console.log('COUNTER_SEQ',JSON.stringify(seq));
// 4) لون الغلط في اللعبة
await p.evaluate(()=>{location.hash='#/bridge/kg1-ar-let-01';}); await sleep(2400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/العب|اللعبة/.test(x.textContent||''));if(b)b.click();}); await sleep(2800);
await p.evaluate(()=>{const els=[...document.querySelectorAll('button,.opt,.tile')].filter(e=>/^[\u0621-\u064A]$/.test(e.textContent.trim()));const w=els.find(e=>e.textContent.trim()!=='أ');if(w)w.click();});
await sleep(1200);
console.log('GAME_WRONG_STYLE',JSON.stringify(await p.evaluate(()=>{const w=document.querySelector('.opt.wrong');if(!w)return null;const cs=getComputedStyle(w);return {bd:cs.borderColor,bw:cs.borderWidth,op:cs.opacity}})));
await p.screenshot({path:'/tmp/game-wrong-style.png'});
await br.close(); srv.kill();
