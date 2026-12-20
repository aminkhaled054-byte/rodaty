import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9221, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
async function go(u){ try{ await page.goto(u,{waitUntil:'domcontentloaded',timeout:20000}); }catch(e){} await sleep(2200); }
await go(B+'/index.html?t='+Date.now());
try{ await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); }); }catch(e){}
await go(B+'/index.html?t='+Date.now()+'#/home');
const out = await page.evaluate(()=>{
  const A=App.addProfile({name:'تسنيم'}); App.addStars(7);
  const Bp=App.addProfile({name:'مالك'}); App.addStars(6);
  const C=App.addProfile({name:'بَطَل'}); App.addStars(1);
  const ids=[A.id,Bp.id,C.id];
  const read=()=>{ const v2=JSON.parse(localStorage.getItem('rodaty_v2')||'{}');
    return ids.map(id=>({id, prof:(v2.profiles.find(p=>p.id===id)||{}).stars, key:localStorage.getItem('rodaty_stars_'+id)})); };
  const snapshots=[read()];
  for(let i=0;i<5;i++){ const id=ids[i%3]; App.switchChild(id); snapshots.push(read()); }
  return {snapshots, final:read()};
});
console.log(JSON.stringify(out.final));
console.log(JSON.stringify(out.snapshots.map(s=>s.map(x=>x.prof+'/'+x.key).join(' '))));
await br.close(); srv.kill();
