import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9821';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
console.log('BOOT',await bootGuest(p,`http://127.0.0.1:${PORT}`));
const seed=await p.evaluate(()=>{
  const out={};
  try{
    for(let i=1;i<=11;i++){const id='kg1-ar-let-'+String(i).padStart(2,'0');App.state.learned['dars_'+id]=true;}
    out.learnedCount=Object.keys(App.state.learned).length;
    out.unlock=!!window.Unlock;
    if(window.Unlock&&Unlock.learned) out.unlockLearned=!!Unlock.learned('kg1-ar-let-11');
  }catch(e){out.err=String(e)}
  return out;
});
console.log('SEED',JSON.stringify(seed));
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/11';}); await sleep(3000);
console.log('PAGE',await p.evaluate(()=>location.hash+' | '+document.body.innerText.replace(/\n+/g,' ').slice(0,120)));
await br.close(); srv.kill();
