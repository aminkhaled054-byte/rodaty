import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9551'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9551/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1600);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3500);
for(const idx of [2,3]){
  await p.evaluate(i=>{const w=document.querySelector('.steps');if(w&&w.__show)w.__show(i);},idx); await sleep(1600);
  const kids=await p.evaluate(()=>{const c=document.querySelector('.steps-body > .step-card');if(!c)return [];return [...c.children].map(x=>({c:x.className,h:Math.round(x.getBoundingClientRect().height),mb:getComputedStyle(x).marginBottom,mt:getComputedStyle(x).marginTop}));});
  console.log('KIDS'+idx,JSON.stringify(kids));
  await p.evaluate(()=>{const b=document.querySelector('.steps-body');if(b)b.scrollTop=0;});
  await sleep(700);
  const m=await p.evaluate(()=>{
    const body=document.querySelector('.steps-body');
    const card=document.querySelector('.step-pos')||document.querySelector('.steps-body > .step-card');
    const bar=document.querySelector('.steps-bar, .lp-bar, .bar-bottom, footer, .tabbar');
    const btns=[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return r.bottom>window.innerHeight-90&&r.width>100;});
    const last=card?card.lastElementChild:null;
    return {vh:window.innerHeight, bodyScroll:body?{h:body.clientHeight,sh:body.scrollHeight,ov:getComputedStyle(body).overflowY}:null,
      cardBottom:card?Math.round(card.getBoundingClientRect().bottom):null,
      lastBottom:last?Math.round(last.getBoundingClientRect().bottom):null,
      barTop:bar?Math.round(bar.getBoundingClientRect().top):null,
      bodyTop:body?Math.round(body.getBoundingClientRect().top):null,bodyBot:body?Math.round(body.getBoundingClientRect().bottom):null,lastTextBottom:(function(){const els=[...document.querySelectorAll('.step-card .blk, .step-card p, .step-card .tip')];if(!els.length)return null;return Math.round(Math.max.apply(null,els.map(e=>e.getBoundingClientRect().bottom))) })(),bottomBtns:btns.map(b=>({t:b.textContent.trim().slice(0,14),top:Math.round(b.getBoundingClientRect().top)}))};
  });
  console.log('STEP'+idx,JSON.stringify(m));
  await p.screenshot({path:`/tmp/s390-${idx}.png`});
}
await br.close(); srv.kill();
