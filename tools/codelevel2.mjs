import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9101, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.setRequestInterception(true);
page.on('request',(req)=>{
  const u=req.url();
  if(u.includes('/api/child/login')){
    req.respond({status:200,contentType:'application/json',body:JSON.stringify({token:'t',child:{id:'c1',name:'حمزة',level:'KG1',class_id:'k',class_name:'كيجي ١'}})});
    return;
  }
  if(u.includes('/api/')){ req.respond({status:200,contentType:'application/json',body:'{}'}); return; }
  req.continue();
});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3200);
const panel=await page.evaluate(()=>{
  const p=document.getElementById('kid-entry');
  const inp=p?p.querySelector('input'):null;
  const go=p?[...p.querySelectorAll('button')].find(b=>b.textContent.trim()==='دخول'):null;
  if(inp&&go){ inp.value='CH-5542CA'; inp.dispatchEvent(new Event('input',{bubbles:true})); go.click(); return 'clicked'; }
  return p?'no-input-or-go':'no-panel';
});
await sleep(3000);
const st=await page.evaluate(()=>({curLevel:(window.App&&App.state)?App.state.curLevel:null, grade:(window.App&&App.state)?App.state.grade:null, name:(window.App&&App.state)?App.state.name:null, hash:location.hash}));
console.log(panel, JSON.stringify(st));
await br.close(); srv.kill();
