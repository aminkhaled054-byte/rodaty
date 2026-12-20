import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9027, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:640,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2400);
// balloons
for(let r=0;r<3;r++){
  await page.evaluate(()=>{const t=(window.__lessonGame||{}).target; const b=[...document.querySelectorAll('.balloon')].filter(x=>x.offsetParent).find(x=>(x.getAttribute('data-letter')||x.textContent.trim())===t); if(b)b.click();});
  await sleep(1400);
}
// if game1 ended with a celebration, click its continue
await page.evaluate(()=>{const b=[...document.querySelectorAll('.celeb-go')].find(x=>x.offsetParent); if(b)b.click();});
await sleep(1200);
// play find until celebration
for(let i=0;i<16;i++){
  const st=await page.evaluate(()=>{
    if(document.querySelector('.cel-overlay')) return {act:'celeb'};
    const host=[...document.querySelectorAll('.ge-host')].filter(x=>x.offsetParent)[0];
    if(!host) return {act:'no-host'};
    const tg=host.getAttribute('data-target');
    const btns=[...host.querySelectorAll('button.opt')].filter(b=>b.offsetParent&&!b.disabled);
    if(!btns.length) return {act:'none', txt:(host.textContent||'').slice(0,40)};
    const bl=(c)=>{try{return window.baseLetter?window.baseLetter(c):c;}catch(e){return c;}};
    const keys=(window.WORD_KEY?Object.keys(window.WORD_KEY).filter(L=>bl(L)===bl(tg)).map(L=>window.WORD_KEY[L]):[]);
    let hit=btns.find(b=>{const im=b.querySelector('img'); if(!im) return false; const m=(im.getAttribute('src')||'').match(/word-([a-z0-9]+)-600/); return !!(m&&keys.indexOf(m[1])>=0);});
    if(!hit) hit=btns.find(b=>(b.textContent||'').trim()===tg);
    hit=hit||btns[0]; hit.click();
    return {act:'click', txt:(hit.textContent||'').trim()};
  });
  if(st.act==='celeb'){ console.log('celeb reached at iter',i); break; }
  await sleep(1400);
}
// gap sampling after the last click
const samples=[];
for(let k=0;k<12;k++){
  const s=await page.evaluate(()=>{
    const host=[...document.querySelectorAll('.ge-host')].filter(x=>x.offsetParent)[0];
    const ov=document.querySelector('.cel-overlay');
    return {t:0, hostChildren:host?host.children.length:null, hostEmptyTxt:host?((host.textContent||'').trim().length):null, overlay:!!ov, ovTitle:ov?((ov.querySelector('.celeb-title')||{}).textContent||'').slice(0,24):null, res:!!document.querySelector('.result')};
  });
  samples.push({ms:k*250, ...s});
  await sleep(250);
}
console.log(JSON.stringify(samples));
await br.close(); srv.kill();
