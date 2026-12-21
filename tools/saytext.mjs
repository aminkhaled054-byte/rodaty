import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9273, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(5000);
console.log('HELPERS ' + JSON.stringify(await page.evaluate(()=>({
  sayText: typeof window.sayText, arWords: typeof window.arWords,
  soundSayIsSilent: (function(){ try { return String(window.Sound.say).indexOf('silent') >= 0 || /function silent/.test(String(window.Sound.say)); } catch(e){ return null; } })()
}))));
console.log('CALL ' + JSON.stringify(await page.evaluate(()=>{
  const got=[];
  const orig = window.Speak && window.Speak.arabic;
  if (window.Speak) window.Speak.arabic = function(t){ got.push(t); return true; };
  try { window.sayText(window.arWords(5)); window.sayText('  '); window.sayText(null); } catch(e){ got.push('ERR:'+e.message); }
  if (window.Speak && orig) window.Speak.arabic = orig;
  return {got};
})));
await br.close(); srv.kill();
