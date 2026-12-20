import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9114, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const lessons=process.argv.slice(2);
for(const l of lessons){
  const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
  const logs=[];
  page.on('console',m=>{const t=m.text(); if(/listen_done|listen_nostart|listen_timeout/.test(t)) logs.push(t);});
  page.on('pageerror',e=>logs.push('ERR:'+String(e).slice(0,80)));
  await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2200);
  await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
  await sleep(1100);
  for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(400);}
  await page.evaluate(u=>{try{App.go(u)}catch(e){location.hash=u}}, '#/dars/'+l);
  await sleep(1600);
  const clicked=await page.evaluate(()=>{const b=[...document.querySelectorAll('.step-card .btn')].find(x=>/واسمع/.test(x.textContent||'')&&x.offsetParent); if(b){b.click();return true;} return false;});
  const t0=Date.now(); let doneAt=null, nextAt=null;
  for(let i=0;i<40;i++){
    const st=await page.evaluate(()=>{const w=document.querySelector('.steps'); const n=document.querySelector('.steps-foot .steps-next, .steps-next');
      return {d0:(w&&w.__done)?!!w.__done(0):null, nd:n?!!n.disabled:null};});
    if(st.d0 && doneAt===null) doneAt=Date.now()-t0;
    if(st.nd===false && nextAt===null) nextAt=Date.now()-t0;
    if(doneAt!==null && nextAt!==null) break;
    await sleep(250);
  }
  console.log(l, JSON.stringify({clicked, doneMs:doneAt, nextMs:nextAt, logs:logs.slice(0,4)}));
  await page.close();
}
await br.close(); srv.kill();
