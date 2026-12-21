import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9285, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4500);
for (let g=0; g<3; g++){ const c=await page.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click(); return 1;} return 0; }); if(!c) break; await sleep(1000); }
await page.evaluate(()=>{ try{ App.go('#/dars/pre-letters/0'); }catch(e){ location.hash='#/dars/pre-letters/0'; } });
await sleep(4500);
console.log('DOM ' + JSON.stringify(await page.evaluate(()=>{
  const cards=[...document.querySelectorAll('.step-card')];
  return {
    nodes: document.querySelectorAll('.step-node').length,
    cards: cards.length,
    withMountKey: cards.filter(c=>c.__mountKey).map(c=>c.__mountKey),
    classes: cards.slice(0,8).map(c=>c.className),
    geHosts: document.querySelectorAll('.ge-host').length,
    gamesLike: [...document.querySelectorAll('[class*="game"],[class*="ge-"]')].slice(0,10).map(e=>e.className),
    bodyHead: (document.body.innerText||'').split('\n').filter(Boolean).slice(0,12).join(' | ')
  };
})));
await br.close(); srv.kill();
