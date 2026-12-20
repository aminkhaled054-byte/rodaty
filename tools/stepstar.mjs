import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9236, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.setRequestInterception(true);
page.on('request', r=>{ if(/sw\.js/.test(r.url())) r.abort().catch(()=>{}); else r.continue().catch(()=>{}); });
await page.evaluateOnNewDocument(()=>{ window.__log=[];
  const iv=setInterval(()=>{ if(window.App&&App.awardDone&&!App.awardDone.__w){ const o=App.awardDone; App.awardDone=function(){ window.__log.push({fn:'awardDone', stack:(new Error()).stack.split('\n').slice(2,6).join(' | ')}); return o.apply(App,arguments); }; App.awardDone.__w=1; clearInterval(iv);} },20); });
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2200); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_player','hamza'); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/dars/pre-colors/0');
await sleep(2500);
await page.evaluate(()=>{ if(window.App&&App.addStars&&!App.addStars.__w2){ const o=App.addStars; App.addStars=function(n){ window.__log.push({fn:'addStars '+n, stack:(new Error()).stack.split('\n').slice(2,7).join(' | ')}); return o.apply(App,arguments); }; App.addStars.__w2=1; } });
const click=async(t)=>page.evaluate((x)=>{const b=[...document.querySelectorAll('button')].filter(y=>y.offsetParent&&y.textContent.includes(x))[0]; if(!b) return false; b.click(); return true;},t);
const r={};
r.s0=await page.evaluate(()=>App.state.stars||0);
r.listen=await click('اسمع'); await sleep(6000);
r.s1=await page.evaluate(()=>App.state.stars||0);
r.next=await page.evaluate(()=>{const b=document.querySelector('button.btn.sun.wide.steps-next'); if(!b||b.disabled) return false; b.click(); return true;});
await sleep(1500);
r.s2=await page.evaluate(()=>App.state.stars||0);
r.step=await page.evaluate(()=>((document.querySelector('.stp-n')||{}).textContent||'').trim());
r.log=await page.evaluate(()=>(window.__log||[]).slice(0,2));
console.log(JSON.stringify(r,null,1));
await br.close(); srv.kill();
