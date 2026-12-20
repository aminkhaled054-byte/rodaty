import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9240, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
await page.evaluateOnNewDocument(()=>{ window.__log=[];
  const iv=setInterval(()=>{ if(window.App&&App.addStars&&!App.addStars.__w){ const o=App.addStars; App.addStars=function(n){ window.__log.push('addStars '+n); return o.apply(App,arguments); }; App.addStars.__w=1; }
    if(window.starAllow&&!window.starAllow.__w){ const s=window.starAllow; window.starAllow=function(){ const r=s.apply(null,arguments); window.__log.push('starAllow→'+r+' @ '+(new Error()).stack.split('\n')[2].trim()); return r; }; window.starAllow.__w=1; }
  },20); });
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2400); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/dars/pre-colors/0');
await sleep(1500);
const out = await page.evaluate(()=>{
  const r={};
  r.before = {stars:App.state.stars||0, lstar:Object.keys(localStorage).filter(k=>k.startsWith('rodaty_lstar'))};
  try { Celebrate.win({ title:'x', sound:false }); } catch(e){ r.celebErr=String(e).slice(0,60); }
  try { document.querySelectorAll('.cel-overlay').forEach(o=>o.remove()); } catch(e){}
  r.afterCelebrate = {stars:App.state.stars||0, lstar:Object.keys(localStorage).filter(k=>k.startsWith('rodaty_lstar')), log:(window.__log||[]).slice(0,4)};
  return r;
});
console.log(JSON.stringify(out,null,1));
await br.close(); srv.kill();
