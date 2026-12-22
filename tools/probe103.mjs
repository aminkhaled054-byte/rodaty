import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const W=Number(process.argv[2]||390), H=Number(process.argv[3]||844), PORT=process.argv[4]||'9783';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:W,height:H,deviceScaleFactor:1,isMobile:W<500,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto(`http://127.0.0.1:${PORT}/index.html?t=`+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1400);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2800);
const state=()=>p.evaluate(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
  const btns=[...document.querySelectorAll('button')].filter(vis).map(b=>(b.innerText||'').trim()).filter(Boolean);
  const canv=[...document.querySelectorAll('canvas')].filter(vis).map(c=>{const r=c.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]});
  const t=(document.querySelector('.steps-title,.kid-step-title,.step-title,h1,h2')||{}).innerText||'';
  return {btns,canv,title:(t||'').slice(0,60)};
});
for(let i=0;i<6;i++){
  const s=await state(); console.log('S'+i,JSON.stringify(s).slice(0,400));
  const clicked=await p.evaluate(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
    const b=[...document.querySelectorAll('button')].filter(vis).find(x=>/التالي|كمّل/.test(x.innerText||''));if(b){b.click();return (b.innerText||'').trim()}return null});
  console.log('  CLICKED',clicked);
  await sleep(2500);
}
await p.screenshot({path:`/tmp/steps-${W}.png`});
await br.close(); srv.kill();
