import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9011, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="5"]'); if(d)d.click();});
await sleep(2400);
const stars0=await page.evaluate(()=>{const e=document.querySelector('#star-count')||document.querySelector('[data-stars]'); return e?e.textContent.trim():'none';});
const out=[];
for(let i=0;i<3;i++){
  const st=await page.evaluate(()=>{
    const card=[...document.querySelectorAll('.quiz-q')].filter(x=>x.offsetParent)[0];
    if(!card) return null;
    const os=[...card.querySelectorAll('.quiz-o')].map(o=>({t:o.textContent.trim(),cls:o.className}));
    return {p:card.querySelector('.quiz-p').textContent.trim(), ans:card.getAttribute('data-answer'), opts:os,
      stars:(document.querySelector('#star-count')||{textContent:'?'}).textContent.trim()};
  });
  if(!st) break;
  out.push({q:i+1, ...st});
  // click a WRONG option if any, capture classes 60ms later
  const wrongIdx = st.opts.findIndex(o=>o.t!==st.ans);
  if(wrongIdx>=0){
    await page.evaluate((k)=>{const card=[...document.querySelectorAll('.quiz-q')].filter(x=>x.offsetParent)[0]; card.querySelectorAll('.quiz-o')[k].click();}, wrongIdx);
    await sleep(120);
    const after=await page.evaluate(()=>{const card=[...document.querySelectorAll('.quiz-q')].filter(x=>x.offsetParent)[0]; return [...card.querySelectorAll('.quiz-o')].map(o=>({t:o.textContent.trim(),cls:o.className,border:getComputedStyle(o).borderColor}));});
    out[out.length-1].afterWrong=after;
    await sleep(700);
  }
  // now click correct
  await page.evaluate(()=>{const card=[...document.querySelectorAll('.quiz-q')].filter(x=>x.offsetParent)[0]; const a=card.getAttribute('data-answer'); [...card.querySelectorAll('.quiz-o')].forEach(o=>{if(o.textContent.trim()===a)o.click();});});
  await sleep(150);
  const okState=await page.evaluate(()=>{const card=[...document.querySelectorAll('.quiz-q')].filter(x=>x.offsetParent)[0]; if(!card)return null; return {cls:[...card.querySelectorAll('.quiz-o')].map(o=>o.textContent.trim()+':'+o.className), stars:(document.querySelector('#star-count')||{textContent:'?'}).textContent.trim()};});
  out[out.length-1].afterCorrect=okState;
  await sleep(900);
}
const end=await page.evaluate(()=>({stars:(document.querySelector('#star-count')||{textContent:'?'}).textContent.trim(), overlay:(document.querySelector('.cel-card')||{}).textContent, ovW:(()=>{const c=document.querySelector('.cel-card'); if(!c)return null; const b=c.getBoundingClientRect(); return {w:Math.round(b.width),y:Math.round(b.y),h:Math.round(b.height)};})()}));
console.log(JSON.stringify({stars0,out,end},null,1));
await br.close(); srv.kill();
