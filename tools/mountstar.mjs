import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9230, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
await page.evaluateOnNewDocument(()=>{
  window.__starLog=[];
  const iv=setInterval(()=>{ if(window.App&&App.addStars&&!App.addStars.__w){ const o=App.addStars; App.addStars=function(n){ try{ window.__starLog.push({n:n, stack:(new Error()).stack.split('\n').slice(2,6).join(' | ')}); }catch(e){} return o.apply(App,arguments); }; App.addStars.__w=1; clearInterval(iv);} },20);
});
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2400); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/dars/pre-quran/0');
await sleep(4500);
const out = await page.evaluate(()=>({stars:App.state.stars, log:(window.__starLog||[]).slice(0,3), step:(document.querySelector('main')||{}).innerText.replace(/\s+/g,' ').slice(0,40)}));
console.log(JSON.stringify(out,null,1));
await br.close(); srv.kill();
