import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9641'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9641/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1400);
await p.evaluate(()=>{window.__p=[];if(window.Voice&&Voice.play){const o=Voice.play;Voice.play=function(k){window.__p.push(String(k));return o.apply(this,arguments)}};try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2800);
await p.evaluate(()=>{window.__p=[];});
for(let k=0;k<3;k++){await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].filter(x=>/التالي/.test(x.textContent||'')&&!x.disabled);if(b[0])b[0].click();}); await sleep(1500);}
console.log('STEPHDR',await p.evaluate(()=>{const h=document.querySelector('.step-pos .step-h')||document.querySelector('.step-h');return h?h.textContent.trim():'none'}));
await sleep(1200);
console.log('STEP4AUTO',JSON.stringify(await p.evaluate(()=>window.__p)));
// duel names
const duel=await p.evaluate(()=>{
  try{
    if(!window.DuelOnline) return {err:'no module'};
    const fns=Object.keys(window.DuelOnline);
    return {keys:fns};
  }catch(e){return {err:String(e)}}
});
console.log('DUELMOD',JSON.stringify(duel).slice(0,300));
const qs=await p.evaluate(()=>{try{const out=DuelOnline.buildQuestions(12, 12345);return out.map(q=>({show:q.show,answer:q.answer,choices:q.choices}))}catch(e){return {err:String(e)}}});
console.log('DUELQ',JSON.stringify(qs));
await br.close(); srv.kill();
