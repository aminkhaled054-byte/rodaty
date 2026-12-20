import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9032, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
await page.setRequestInterception(true);
page.on('request', req => {
  const u=req.url();
  if(/\/api\//.test(u)) console.log('REQ '+req.method()+' '+u.slice(0,90));
  const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'};
  if(/\/api\/child\/login/.test(u)) {
    if(req.method()==='OPTIONS') return req.respond({status:204,headers:cors,body:''});
    return req.respond({status:200,headers:cors,contentType:'application/json',body:JSON.stringify({token:'test-token',child:{id:1,name:'حمزة',level:'pre',class_id:1,class_name:'KG1'}})});
  }
  if(/\/api\/child\/(hw|state|today)/.test(u)) return req.respond({status:200,contentType:'application/json',body:JSON.stringify({ok:true,items:[],days:[]})});
  req.continue();
});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(3000);
const r=await page.evaluate(async ()=>{
  const sleep2=ms=>new Promise(r=>setTimeout(r,ms));
  const e=document.getElementById('kid-entry');
  if(!e) return {err:'no panel'};
  const inp=e.querySelector('input');
  if(!inp) return {err:'no input'};
  inp.value='HAMZA1'; inp.dispatchEvent(new Event('input',{bubbles:true}));
  const btn=[...e.querySelectorAll('button')].find(b=>/دخول/.test((b.textContent||'').trim()));
  if(!btn) return {err:'no button'};
  btn.click();
  await sleep2(2500);
  return {name:(window.App&&App.state)?App.state.name:null, ls:localStorage.getItem('hamza.student.name'),
    prof:(function(){try{return window.KidProfile&&KidProfile.get?KidProfile.get('name'):null}catch(x){return 'x'}})(),
    hash:location.hash, body:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,120)};
});
console.log(JSON.stringify(r));
await sleep(800);
await page.screenshot({path:'test-artifacts/name-login.png'});
await br.close(); srv.kill();
