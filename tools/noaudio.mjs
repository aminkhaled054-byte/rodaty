import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9235, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
await page.evaluateOnNewDocument(()=>{
  const iv=setInterval(()=>{ if(window.Voice&&Voice.play&&!Voice.play.__b){ Voice.play=function(){ return Promise.reject(new Error('blocked')); }; Voice.play.__b=1; clearInterval(iv);} },20);
});
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2200); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/dars/pre-colors/2');
await sleep(2500);
const before = await page.evaluate(()=>{ const b=document.querySelector('button.btn.sun.wide.steps-next'); return {disabled:b?b.disabled:'none', step:((document.querySelector('.stp-n')||{}).textContent||'').trim()}; });
await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&x.textContent.includes('دوس واسمع'))[0]; if(b) b.click(); });
await sleep(3000);
const after = await page.evaluate(()=>{ const b=document.querySelector('button.btn.sun.wide.steps-next'); return {disabled:b?b.disabled:'none', step:((document.querySelector('.stp-n')||{}).textContent||'').trim(), stars:App.state.stars||0}; });
console.log(JSON.stringify({before, after}));
await br.close(); srv.kill();
