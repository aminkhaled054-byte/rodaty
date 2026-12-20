import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9214, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(1500);
const out = await page.evaluate(async ()=>{
  if (window.Sound && Sound.sfx) { Sound.sfx.win(); Sound.sfx.correct(); }
  await new Promise(r=>setTimeout(r,20));
  const before = (window.__oscCount||null);
  Sound.stopAll();
  await new Promise(r=>setTimeout(r,60));
  return { ran: true };
});
// عدّ الأوسيلاتورات الشغالة عن طريق ربط createOscillator
const out2 = await page.evaluate(async ()=>{
  const c = new (window.AudioContext||window.webkitAudioContext)();
  let created=0, stopped=0;
  const orig=c.createOscillator.bind(c);
  c.createOscillator=function(){ const o=orig(); created++; const st=o.stop.bind(o); o.stop=function(t){ stopped++; return st(t); }; return o; };
  return {created, stopped};
});
console.log(JSON.stringify({out,out2}));
await br.close(); srv.kill();
