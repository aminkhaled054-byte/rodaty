import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9561'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9561/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1600);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3200);
await p.evaluate(()=>{const w=document.querySelector('.steps');if(w&&w.__show)w.__show(2);}); await sleep(1800);
const m=await p.evaluate(()=>{
  const hint=document.querySelector('.trace-hint');
  const card=document.querySelector('.steps-body > .step-card')||document.querySelector('.step-card');
  const walk=(el,d)=>{if(!el||d>4)return [];return [...el.children].map(c=>{const r=c.getBoundingClientRect();return {c:(c.className||'').toString().slice(0,40),y:Math.round(r.y),b:Math.round(r.bottom),h:Math.round(r.height),kids:walk(c,d+1)}});};
  const r=hint?hint.getBoundingClientRect():null;
  return {vh:window.innerHeight, hint:r?{y:Math.round(r.y),b:Math.round(r.bottom),h:Math.round(r.height),txt:hint.textContent.slice(0,30),cls:hint.className}:null,
    parentOfHint: hint&&hint.parentElement?{cls:hint.parentElement.className,y:Math.round(hint.parentElement.getBoundingClientRect().y),b:Math.round(hint.parentElement.getBoundingClientRect().bottom)}:null,
    card: card?{cls:card.className,y:Math.round(card.getBoundingClientRect().y),b:Math.round(card.getBoundingClientRect().bottom),kids:walk(card,0)}:null};
});
console.log('M',JSON.stringify(m).slice(0,1400));
await br.close(); srv.kill();
