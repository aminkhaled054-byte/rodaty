import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9223, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2200); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/home');
const out = await page.evaluate(()=>{
  const A=App.addProfile({name:'أ'}); App.addStars(6);
  const Bp=App.addProfile({name:'ب'}); App.addStars(3);
  const C=App.addProfile({name:'ج'}); App.addStars(1);
  const ids=[A.id,Bp.id,C.id];
  const read=()=>{ const v2=JSON.parse(localStorage.getItem('rodaty_v2')||'{}');
    return ids.map(id=>(v2.profiles.find(p=>p.id===id)||{}).stars+'/'+localStorage.getItem('rodaty_stars_'+id)).join(' '); };
  const snaps=[read()];
  const hdrs=[];
  for(let i=0;i<5;i++){ App.switchProfile(ids[i%3]); snaps.push(read()); hdrs.push(((document.getElementById('star-count')||{}).textContent||'').trim()); }
  return {snaps, hdrs, state:App.state.stars};
});
console.log(JSON.stringify(out));
await br.close(); srv.kill();
