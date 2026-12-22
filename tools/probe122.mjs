import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9959';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
async function run(label, prep){
  const ctx=await br.createBrowserContext();
  const p=await ctx.newPage();
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  const errs=[];
  p.on('pageerror',e=>errs.push('PAGEERR '+String(e).slice(0,180)));
  p.on('console',m=>{ if(m.type()==='error') errs.push('CONSOLE '+String(m.text()).slice(0,160)); });
  const t0=Date.now();
  await p.goto(`http://127.0.0.1:${PORT}/index.html?t=`+Date.now(),{waitUntil:'domcontentloaded'});
  if(prep) { try{ await prep(p); }catch(e){ errs.push('PREP '+e.message); } }
  // هل الـmain thread بيرد؟ قياس زمن evaluate
  let evalMs=null, state=null;
  try{
    const te=Date.now();
    state=await Promise.race([ p.evaluate(()=>({txt:document.body.innerText.replace(/\n+/g,' | ').slice(0,120), opts:document.querySelectorAll('.ts-opt').length, skel:!!document.getElementById('boot-skel'), sid:window.__sid||null})), new Promise((_,rej)=>setTimeout(()=>rej(new Error('EVAL_TIMEOUT_15s')),15000)) ]);
    evalMs=Date.now()-te;
  }catch(e){ evalMs='TIMEOUT'; }
  console.log(label,'load_ms',Date.now()-t0,'eval_ms',evalMs,JSON.stringify(state).slice(0,200));
  console.log(label,'ERRORS',JSON.stringify(errs.slice(0,6)));
  await p.screenshot({path:`/tmp/fresh-${label}.png`});
  await ctx.close();
}
// 1) تخزين نضيف تمامًا، روت مباشر للاختبار
await run('EMPTY_TEST', async p=>{ await p.evaluate(()=>localStorage.clear()); await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01'}); await sleep(2500); });
// 2) تخزين نضيف تمامًا، روت الدرس
await run('EMPTY_LESSON', async p=>{ await p.evaluate(()=>localStorage.clear()); await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters'}); await sleep(2500); });
// 3) نضيف تمامًا بدون أي hash
await run('EMPTY_HOME', async p=>{ await p.evaluate(()=>localStorage.clear()); await p.reload({waitUntil:'domcontentloaded'}); await sleep(2500); });
await br.close(); srv.kill();
