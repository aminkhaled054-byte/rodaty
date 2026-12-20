import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9222, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2400); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/dars/pre-numbers/4');
const out = await page.evaluate(()=>{
  const s0=App.state.stars||0;
  // محاكاة نهاية الدرس: awardDone + احتفال + نشاط جوّه الدرس
  try{ App.addStars(1); }catch(e){}
  try{ if(window.starAllow()) App.addStars(1); }catch(e){}
  try{ if(window.starAllow()) App.addStars(1); }catch(e){}
  return {s0, s1:App.state.stars, keys:Object.keys(localStorage).filter(k=>k.startsWith('rodaty_lstar'))};
});
console.log(JSON.stringify(out));
await br.close(); srv.kill();
