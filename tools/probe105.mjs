import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const W=Number(process.argv[2]||390), H=Number(process.argv[3]||844), PORT=process.argv[4]||'9785';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:W,height:H,deviceScaleFactor:1,isMobile:W<500,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto(`http://127.0.0.1:${PORT}/index.html?t=`+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1400);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2800);
await p.evaluate(()=>{window.__toast=[];window.__plays=[];
  new MutationObserver(()=>{const t=document.querySelector('.voice-toast.is-on');if(t)window.__toast.push(t.textContent)}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class'],childList:true});
  if(window.Voice){const o=Voice.play;Voice.play=function(k,op){window.__plays.push(String(k));return o.apply(Voice,arguments)}}});
const clickNext=()=>p.evaluate(()=>{const v=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const skip=[...document.querySelectorAll('button')].filter(v).find(x=>/عدّي الخطوة/.test(x.innerText||''));
  const nx=[...document.querySelectorAll('button')].filter(v).find(x=>/^\s*التالي/.test(x.innerText||''));
  const mic=[...document.querySelectorAll('button')].filter(v).find(x=>/بنكمّل عادي|مفيش مايك/.test(x.innerText||''));
  const said=[...document.querySelectorAll('button')].filter(v).find(x=>/^\s*قلتها/.test(x.innerText||''));
  if(skip){skip.click();return 'skip'}
  if(said){said.click();return 'said'}
  if(nx){nx.click();return 'next'}
  if(mic){mic.click();return 'mic'}
  return 'none'});
const optsCount=()=>p.evaluate(()=>{const v=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  return [...document.querySelectorAll('.ts-opt,.rv-opt')].filter(v).length});
for(let i=0;i<14;i++){
  const n=await optsCount(); const did=await clickNext();
  console.log('i'+i,'opts',n,'did',did);
  if(n>0){break}
  await sleep(1800);
}
console.log('OPTS_NOW',await optsCount());
const before=await p.evaluate(()=>window.__plays.slice());
await p.evaluate(()=>{const v=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const opts=[...document.querySelectorAll('.ts-opt,.rv-opt')].filter(v);
  const wrong=opts.find(o=>!/^أ/.test(o.innerText.trim()));
  (wrong||opts[1]||opts[0]).click();});
await sleep(1000);
const out=await p.evaluate(()=>{const v=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const fb=document.querySelector('.ts-fb,.rv-wrong');
  return {strip:(fb&&fb.textContent)||'',toasts:window.__toast,
    opts:[...document.querySelectorAll('.ts-opt,.rv-opt')].filter(v).map(o=>({t:(o.innerText||'').trim().slice(0,16),op:getComputedStyle(o).opacity,bd:getComputedStyle(o).borderColor,bw:getComputedStyle(o).borderWidth,cls:o.className})),
    btns:[...document.querySelectorAll('button')].filter(v).map(b=>(b.innerText||'').trim()).filter(Boolean).slice(0,10)};});
console.log('STRIP',JSON.stringify(out.strip));
console.log('TOASTS',JSON.stringify(out.toasts));
console.log('OPTS',JSON.stringify(out.opts));
console.log('BTNS',JSON.stringify(out.btns));
await sleep(4000);
console.log('PLAYS',JSON.stringify(await p.evaluate(()=>window.__plays.slice(-8))));
await p.screenshot({path:`/tmp/quiz-wrong-${W}.png`});
await br.close(); srv.kill();
