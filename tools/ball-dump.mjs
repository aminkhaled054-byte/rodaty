import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9024, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="4"]'); if(d)d.click();});
await sleep(2600);
const dump=async(tag)=>{
  const r=await page.evaluate(()=>{
    const bs=[...document.querySelectorAll('.balloon')].filter(b=>b.offsetParent);
    const rects=bs.map(b=>b.getBoundingClientRect().left);
    const order=bs.map((b,i)=>({i,left:Math.round(rects[i]),letter:b.getAttribute('data-letter'),text:(b.textContent||'').trim(),cp:[...(b.getAttribute('data-letter')||'')].map(c=>c.codePointAt(0).toString(16))}));
    order.sort((a,b)=>a.left-b.left);
    return {n:bs.length, target:(window.__lessonGame||{}).target||null, order};
  });
  console.log(tag, JSON.stringify(r));
};
await dump('round1');
// play one round to see round 2/3
for(let k=0;k<2;k++){
  await page.evaluate(()=>{const t=(window.__lessonGame||{}).target; const b=[...document.querySelectorAll('.balloon')].find(x=>x.getAttribute('data-letter')===t); if(b)b.click();});
  await sleep(1500);
  await dump('round'+(k+2));
}
await page.screenshot({path:'test-artifacts/balloons-360x745.png'});
await br.close(); srv.kill();
