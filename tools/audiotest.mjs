import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9414'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage();
await p.goto('http://127.0.0.1:9414/index.html',{waitUntil:'domcontentloaded'}); await sleep(3000);
const r=await p.evaluate(async()=>{
  const out={};
  try { const res=await fetch('assets/sounds/question-name-generic.mp3'); out.status=res.status; const b=await res.arrayBuffer(); out.bytes=b.byteLength; } catch(e){ out.err=String(e); }
  const mm=await (await fetch('assets/sounds/text-map.json')).json();
  out.mapEntry=mm['إيه اسم الحرف ده؟']||null;
  out.voiceHas=!!(window.Voice&&window.Voice.play);
  return out;
});
console.log(JSON.stringify(r));
await br.close(); srv.kill();
