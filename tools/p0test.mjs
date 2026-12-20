/* P0: اختبار عزل النجوم والخطوات بين ٣ أطفال */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9195, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true});
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(1500);
try{ await page.waitForFunction(()=>window.App && window.App.state && window.App.addProfile, {timeout:15000}); }catch(e){ console.log('App مش جاهز:', e.message.slice(0,60)); }
await sleep(800);
const out=await page.evaluate(()=>{
  try{ localStorage.clear(); }catch(e){}
  const log=[];
  const ids=[];
  ['حمزة','تسنيم','مالك'].forEach(n=>{ const p=App.addProfile({name:n}); ids.push(p&&p.id); });
  const setStars=(id,v)=>{ App.switchProfile(id); App.state.stars=0; App.addStars(v); return App.state.stars; };
  const readStars=(id)=>{ App.switchProfile(id); return App.state.stars; };
  const a=setStars(ids[0],6), b=setStars(ids[1],1), c=setStars(ids[2],0);
  const r1=readStars(ids[0]), r2=readStars(ids[1]), r3=readStars(ids[2]);
  /* الخطوات */
  App.switchProfile(ids[0]); window.stepsSet ? stepsSet('pre-let-0',5) : localStorage.setItem(stepsKey('pre-let-0'),'5');
  App.switchProfile(ids[2]);
  const stepsMalek = window.stepsGet ? stepsGet('pre-let-0') : localStorage.getItem(stepsKey('pre-let-0'));
  /* ٥ تبديلات + قراءة نهائية */
  const seq=[ids[1],ids[2],ids[0],ids[2],ids[1]];
  seq.forEach(id=>App.switchProfile(id));
  const final=[readStars(ids[0]),readStars(ids[1]),readStars(ids[2])];
  const keys = Object.keys(localStorage).filter(k=>/rodaty_(stars|steps|daily)/.test(k)).sort();
  const guestKeys = keys.filter(k=>/guest/.test(k));
  return {ids, set:[a,b,c], read:[r1,r2,r3], final, stepsMalek, keys, guestKeys};
});
console.log(JSON.stringify(out,null,1));
await br.close(); srv.kill();
