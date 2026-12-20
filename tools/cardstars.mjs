import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9225, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2200); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/home');
const out = await page.evaluate(()=>{
  const A=App.addProfile({name:'تسنيم'}); App.addStars(2);
  const Bp=App.addProfile({name:'سجدة'}); App.addStars(1);
  const read=()=>({header:((document.getElementById('star-count')||{}).textContent||'').trim(),
                   card:(document.querySelector('.b2-stars')||{}).textContent||'—', state:App.state.stars});
  const rows=[];
  App.switchProfile(A.id); App.render(); rows.push(read());
  App.switchProfile(Bp.id); App.render(); rows.push(read());
  App.switchProfile(A.id); App.render(); rows.push(read());
  return rows;
});
console.log(JSON.stringify(out));
await br.close(); srv.kill();
