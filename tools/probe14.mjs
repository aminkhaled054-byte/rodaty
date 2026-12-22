import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9433'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9433/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
const out=await p.evaluate(()=>{
  const played=[];
  const OA=window.Audio;
  window.Audio=function(src){ played.push(String(src)); const a=OA?new OA(src):{}; return a; };
  try{ if(window.Speak) window.Speak.arabic=function(){return false;}; }catch(e){}
  const q='حرف «أ» في كلمة «أَسَد» — فين؟';
  const r1=[]; 
  // المسار القديم: مع fallbackLetter
  try{ window.Tests && null; }catch(e){}
  return new Promise(res=>{
    // هنستخدم نفس دالة hear من خلال زرار السؤال لو مفيش وصول مباشر
    res({hasHear: typeof window.hear, played});
  });
});
console.log('INFO', JSON.stringify(out));
await br.close(); srv.kill();
