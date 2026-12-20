import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9033, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=/tmp/fake_quiet.wav']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.setRequestInterception(true);
page.on('request', req=>{
  const u=req.url();
  const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'};
  if(/\/api\/asr$/.test(u)){
    if(req.method()==='OPTIONS') return req.respond({status:204,headers:cors,body:''});
    return req.respond({status:200,headers:cors,contentType:'application/json',body:JSON.stringify({ok:false,error:'retry',why:'too_long',text:'أكثر من المطلوبة.',ms:120})});
  }
  if(/\/api\/asr\/health/.test(u)) return req.respond({status:200,headers:cors,contentType:'application/json',body:JSON.stringify({ok:true,engine:true})});
  req.continue();
});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1100);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await page.evaluate(()=>{try{App.go('#/dars/pre-letters/0')}catch(e){location.hash='#/dars/pre-letters/0'}});
await sleep(2600);
await page.evaluate(()=>{const d=document.querySelector('.step-dot[data-step="2"]'); if(d)d.click();});
await sleep(2000);
await page.evaluate(()=>{const m=[...document.querySelectorAll('.mic-round')].filter(x=>x.offsetParent)[0]; if(m)m.click();});
await sleep(6000);
const r=await page.evaluate(()=>{
  const hint=[...document.querySelectorAll('.mic-hint')].filter(x=>x.offsetParent)[0];
  const err=[...document.querySelectorAll('.mic-err')].filter(x=>x.offsetParent)[0];
  const nx=[...document.querySelectorAll('.steps-next')].filter(x=>x.offsetParent)[0];
  const stars=(document.querySelector('#star-count')||{}).textContent;
  return {hint:hint?hint.textContent:null, err:err?err.textContent:null, nextDisabled:nx?nx.disabled:null, stars:stars};
});
console.log(JSON.stringify(r));
await br.close(); srv.kill();
