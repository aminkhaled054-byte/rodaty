import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9322, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:695,deviceScaleFactor:1});
await page.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await sleep(4000);
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b) b.click(); });
await sleep(2400);
await page.evaluate(()=>{ try{App.go('#/exam/pre_ar');}catch(e){location.hash='#/exam/pre_ar';} });
await sleep(2500);
const prompts=[];
for (let i=0;i<1;i++){
  const s = await page.evaluate(()=>({
    q: ((document.querySelector('.ts-q')||{}).textContent||'').trim().slice(0,50),
    prog: ((document.querySelector('.ts-p')||{}).textContent||'').trim(),
    opts: [...document.querySelectorAll('.ts-tile')].map(b=>(b.textContent||'').trim())
  }));
  if (!s.opts.length) break;
  if (s.q) prompts.push(s.q);
  await page.evaluate(()=>{ const b=document.querySelectorAll('.ts-tile'); if(b.length) b[0].click(); });
  await sleep(1900);
}
await sleep(1200);
const res = await page.evaluate(()=>({ text:(document.body.innerText||'').replace(/\n+/g,' | ').slice(0,300), btns:[...document.querySelectorAll('button')].map(b=>(b.textContent||'').trim()).filter(Boolean).slice(0,6) }));
const dup = prompts.filter((p,i)=>prompts.indexOf(p)!==i);
console.log('PROMPTS '+prompts.length+' DUP '+dup.length+' '+JSON.stringify(prompts.slice(0,12)).slice(0,300));
console.log('EXAMRES '+JSON.stringify(res).slice(0,380));
await page.screenshot({path:'/downloads/tour/exam-start.png'});
await br.close(); srv.kill();
