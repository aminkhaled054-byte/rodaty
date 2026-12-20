import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9205, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true});
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(1500);
try{ await page.waitForFunction(()=>window.App&&window.App.state,{timeout:15000}); }catch(e){}
const out=await page.evaluate(async()=>{
  localStorage.clear();
  localStorage.setItem('rodaty_kid', JSON.stringify({who:'hamza', name:''}));
  localStorage.setItem('rodaty_player','hamza');
  try{ App.state.name=''; }catch(e){}
  if (window.Students && Students.askName) { try { Students.askName(); } catch(e){} }
  await new Promise(r=>setTimeout(r,600));
  const ov = document.querySelector('.stu-ov');
  const scope = (window.childScope? childScope(): '?');
  const nm = (window.App&&App.state) ? App.state.name : '';
  return {modal: !!ov, scope: scope, name: nm};
});
console.log(JSON.stringify(out,null,1));
await br.close(); srv.kill();
