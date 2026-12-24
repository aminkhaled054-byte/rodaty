import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9411, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844});
for (const n of [1]) {
  await page.goto(B+'/index.html?t='+Date.now()+'#/sura/'+n,{waitUntil:'domcontentloaded'}); await sleep(8000);
  let d={};
  try{ d=await page.evaluate(()=>{
    const app=document.querySelector('#app')||document.body;
    const txt=app.innerText.replace(/\s+/g,' ').slice(0,300);
    const marks=(app.innerText||'').split('\u06DD').length-1;
    const H=innerHeight; let over=0,who='';
    [...document.querySelectorAll('#app *')].forEach(e=>{const b=e.getBoundingClientRect(); if(b.width<2||b.height<2)return;
      let inScroll=false,p=e.parentElement; while(p){const st=getComputedStyle(p); if(/auto|scroll/.test(st.overflowY)&&p.scrollHeight>p.clientHeight+2){inScroll=true;break;} p=p.parentElement;}
      if(inScroll)return; const o=Math.round(b.bottom-H); if(o>over){over=o;who=e.tagName.toLowerCase()+'.'+(e.className||'').toString().slice(0,22);}});
    return {hash:location.hash, txt, marks, over, who, docH:document.documentElement.scrollHeight};});}
  catch(e){ d={fail:e.message.slice(0,50)}; }
  console.log('sura '+n+':', JSON.stringify(d));
  await page.screenshot({path:'/downloads/surapage-'+n+'.png'});
}
await br.close(); srv.kill();
