import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9030, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2400);
// install the measurement
await page.evaluate(()=>{
  window.__clicks=[]; window.__firstOverlay=null;
  document.addEventListener('click', (ev)=>{ window.__clicks.push({t:performance.now(), on:!!(ev.target&&ev.target.closest&&ev.target.closest('.step-node'))}); }, true);
  const loop=()=>{ if(!window.__firstOverlay && document.querySelector('.cel-overlay')){ const last=window.__clicks.filter(c=>c.on).pop(); window.__firstOverlay={ deltaMs: Math.round(performance.now()-(last?last.t:performance.now())) }; } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
});
// balloons
for(let r=0;r<3;r++){
  await page.evaluate(()=>{const t=(window.__lessonGame||{}).target; const b=[...document.querySelectorAll('.balloon')].filter(x=>x.offsetParent).find(x=>(x.getAttribute('data-letter')||x.textContent.trim())===t); if(b)b.click();});
  await sleep(1400);
}
await page.evaluate(()=>{const b=[...document.querySelectorAll('.celeb-go')].find(x=>x.offsetParent); if(b)b.click();});
await sleep(1300);
await page.evaluate(()=>{ window.__clicks=[]; window.__firstOverlay=null; });
// find game to the end
for(let i=0;i<14;i++){
  const st=await page.evaluate(()=>{
    if(document.querySelector('.cel-overlay')) return 'celeb';
    const host=[...document.querySelectorAll('.ge-host')].filter(x=>x.offsetParent)[0];
    if(!host) return 'nohost';
    const tg=host.getAttribute('data-target');
    const btns=[...host.querySelectorAll('button.opt')].filter(b=>b.offsetParent&&!b.disabled);
    if(!btns.length) return 'none';
    const bl=(c)=>{try{return window.baseLetter?window.baseLetter(c):c;}catch(e){return c;}};
    const keys=(window.WORD_KEY?Object.keys(window.WORD_KEY).filter(L=>bl(L)===bl(tg)).map(L=>window.WORD_KEY[L]):[]);
    let hit=btns.find(b=>{const im=b.querySelector('img'); if(!im) return false; const m=(im.getAttribute('src')||'').match(/word-([a-z0-9]+)-600/); return !!(m&&keys.indexOf(m[1])>=0);});
    if(!hit) hit=btns.find(b=>(b.textContent||'').trim()===tg);
    hit=hit||btns[0]; hit.click(); return 'click';
  });
  if(st==='celeb') break;
  await sleep(1200);
}
await sleep(600);
const res=await page.evaluate(()=>{
  const ov=document.querySelector('.cel-overlay');
  const host=[...document.querySelectorAll('.ge-host')][0];
  const hr=host?host.getBoundingClientRect():null;
  const card=ov?ov.querySelector('.cel-card'):null;
  const cr=card?card.getBoundingClientRect():null;
  return {firstOverlay:window.__firstOverlay, overlay:!!ov, overlayRect:ov?(()=>{const r=ov.getBoundingClientRect();return {top:Math.round(r.top),bottom:Math.round(r.bottom),h:Math.round(r.height)}})():null,
    geHost: hr?{top:Math.round(hr.top),bottom:Math.round(hr.bottom),h:Math.round(hr.height)}:null,
    card: cr?{top:Math.round(cr.top),bottom:Math.round(cr.bottom)}:null, vh:innerHeight};
});
console.log(JSON.stringify(res));
await br.close(); srv.kill();
