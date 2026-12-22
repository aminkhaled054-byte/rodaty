import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10469';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(4200);
for(let i=0;i<7;i++){
  const hd=await p.evaluate(()=>{const c=[...document.querySelectorAll('.step-card')].filter(x=>x.getBoundingClientRect().height>20); return c.map(x=>(x.querySelector('.step-h')||{}).textContent);});
  console.log('STEP'+(i+1)+' '+JSON.stringify(hd));
  if(hd.some(t=>t&&/لعبة|العب|دوّر/.test(t))) break;
  const s=await p.evaluate(()=>{const n=document.querySelector('.steps-foot .steps-next'); if(!n||n.offsetParent===null||n.disabled) return null; const q=n.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2};});
  if(!s){console.log('NO_NEXT'); break;} await p.mouse.click(s.x,s.y); await sleep(2800);
}
console.log('NOW '+JSON.stringify(await p.evaluate(()=>{
  const cards=[...document.querySelectorAll('.fl-card')];
  const c0=cards[0];
  let chain=[]; let e=c0;
  while(e && e!==document.body){ const cs=getComputedStyle(e); chain.push(e.className.toString().slice(0,28)+':'+cs.display+':'+Math.round(e.getBoundingClientRect().height)); e=e.parentElement; }
  return {n:cards.length, chain:chain.slice(0,8), heads:[...document.querySelectorAll('.step-card')].filter(x=>x.getBoundingClientRect().height>20).map(x=>(x.querySelector('.step-h')||{}).textContent), bodyH:document.body.scrollHeight};
})));
await p.screenshot({path:'/tmp/g390.png',fullPage:false});
await br.close(); srv.kill(); process.exit(0);
