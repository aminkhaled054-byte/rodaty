import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9412'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:360,height:640,deviceScaleFactor:2});
await p.goto('http://127.0.0.1:9412/index.html#/dars/kg1-ar-letters/0',{waitUntil:'domcontentloaded'}); await sleep(3000);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();});
await sleep(1200);
await p.goto('http://127.0.0.1:9412/index.html#/dars/kg1-ar-letters/0',{waitUntil:'domcontentloaded'}); await sleep(2500);
const out=await p.evaluate(async()=>{
  const log=[];
  const V=window.Voice||{}; const oldPlay=V.play;
  if(V) V.play=function(k){ log.push('CLIP:'+k); return oldPlay?oldPlay.apply(V,arguments):null; };
  const S=window.Speak||{};
  const oldAr=S.arabic; S.arabic=function(x){ log.push('TTS:'+x); return true; };
  // نحتاج hear من داخل tests.js: معرّضة؟ نستخدم App.Screens.test + الضغط على «اسمع»
  const res=[];
  ['إيه اسم الحرف ده: «أ»؟','إيه اسم الحرف ده: «ب»؟','حرف «أ» في كلمة «أَسَد» — فين؟'].forEach(function(txt){
    log.length=0;
    try { window.__hearTest ? window.__hearTest(txt) : null; } catch(e) {}
    res.push({txt, log:log.slice()});
  });
  return {hasHear: typeof window.__hearTest, res};
});
console.log(JSON.stringify(out).slice(0,600));
await br.close(); srv.kill();
