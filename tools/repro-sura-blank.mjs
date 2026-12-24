import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9423, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for (const n of [1,112,114]) {
  const page=await br.newPage(); await page.setViewport({width:390,height:844});
  const pend=new Set(); const failed=[];
  page.on('request',r=>pend.add(r.url()));
  page.on('requestfinished',r=>pend.delete(r.url()));
  page.on('requestfailed',r=>{failed.push(r.url().slice(-40)+' '+r.failure().errorText); pend.delete(r.url());});
  const t0=Date.now();
  await page.goto(B+'/index.html?t='+Date.now()+'#/sura/'+n,{waitUntil:'domcontentloaded'});
  let state={};
  for (const ms of [3000,6000,10000]) {
    const wait=ms-(Date.now()-t0); if(wait>0) await sleep(wait);
    state=await page.evaluate(()=>({rs:document.readyState, surahs:!!window.SURAHS, app:!!window.App, skel:!!document.getElementById('boot-skel'),
      appTxt:((document.querySelector('#app')||{}).innerText||'').slice(0,40)}));
    if(!state.skel) break;
  }
  console.log('sura',n,JSON.stringify(state),'pending:',[...pend].slice(0,4).map(u=>u.slice(-32)),'failed:',failed.slice(0,3));
  await page.close();
}
await br.close(); srv.kill();
