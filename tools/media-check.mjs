import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9008, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:560,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2800);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(600);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2800);
const out=await page.evaluate(()=>{
  const pic=document.querySelector('.say-along .sa-pic');
  const rules=[];
  for(const sh of document.styleSheets){ let rs=[]; try{rs=sh.cssRules||[]}catch(e){continue}
    const walk=(arr,media)=>{ for(const r of arr){ if(r.cssRules && r.media){ walk(r.cssRules, r.conditionText||r.media.mediaText); } else if(r.selectorText && /sa-pic/.test(r.selectorText) && /height/.test(r.style.cssText)) rules.push({media:media||null,sel:r.selectorText.slice(0,70),css:r.style.cssText.slice(0,60)}); } };
    walk(rs,null);
  }
  return {mm640:matchMedia('(max-height:640px)').matches, innerH:innerHeight, picH:pic?Math.round(pic.getBoundingClientRect().height):null, picCss:pic?getComputedStyle(pic).height:null, rules};
});
console.log(JSON.stringify(out,null,1));
await br.close(); srv.kill();
