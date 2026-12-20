import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9031, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.setRequestInterception(true);
page.on('request', req => {
  const u = req.url();
  if (/\/api\/child\/login/.test(u)) {
    return req.respond({ status: 200, contentType: 'application/json',
      body: JSON.stringify({ token: 'test-token', child: { id: 1, name: 'حمزة', level: 'pre', class_id: 1, class_name: 'KG1' } }) });
  }
  if (/\/api\/child\/hw|\/api\/child\/state/.test(u)) {
    return req.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, items: [] }) });
  }
  req.continue();
});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3000);
// type a code in the kid entry and press the button
const typed = await page.evaluate(()=>{
  const i=document.querySelector('#kid-entry input'); if(!i) return 'no-input';
  i.value='HAMZA1'; i.dispatchEvent(new Event('input',{bubbles:true}));
  const b=[...document.querySelectorAll('#kid-entry button')].find(x=>/دخول|ابدأ/.test((x.textContent||'').trim()));
  if(b){ b.click(); return 'clicked'; }
  return 'no-button';
});
await sleep(3000);
const probe=await page.evaluate(()=>{
  const e=document.getElementById('kid-entry');
  return {exists:!!e, txt:e?(e.innerText||'').replace(/\s+/g,' ').slice(0,120):null, inputs:e?e.querySelectorAll('input').length:0,
    hash:location.hash, guest:(function(){try{return !!localStorage.getItem('hamza.guest')}catch(x){return 'x'}})(), name:(window.App&&App.state)?App.state.name:null,
    prof:(function(){try{return !!(window.KidProfile&&KidProfile.has&&KidProfile.has())}catch(x){return 'x'}})()};
});
console.log('PROBE '+JSON.stringify(probe));
const st=await page.evaluate(()=>{
  const nm=(window.App&&App.state)?App.state.name:null;
  const prof=(window.KidProfile&&KidProfile.get)?KidProfile.get('name'):null;
  const ls=localStorage.getItem('hamza.student.name');
  const txt=(document.body.innerText||'').replace(/\s+/g,' ').slice(0,160);
  return {name:nm, profile:prof, ls, txt, hash:location.hash};
});
console.log(JSON.stringify({typed, st}));
await page.screenshot({path:'test-artifacts/name-after-login.png'});
await br.close(); srv.kill();
