import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const W=Number(process.argv[2]||390), H=Number(process.argv[3]||844), PORT=process.argv[4]||'9801';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:W,height:H,deviceScaleFactor:1,isMobile:W<500,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const ok=await bootGuest(p,`http://127.0.0.1:${PORT}`);
console.log('BOOT',ok);
if(!ok){ await br.close(); srv.kill(); process.exit(0); }
for(let k=0;k<3;k++){
  await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){};location.hash='#/home';}); await sleep(500);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2600);
  const has=await p.evaluate(()=>!!document.querySelector('.sa-bigletter, .step-card'));
  if(has) break;
}
console.log('HASH',await p.evaluate(()=>location.hash+' | '+(document.body.innerText||'').replace(/\n+/g,' ').slice(0,80)));
const m=await p.evaluate(()=>{
  const bl=document.querySelector('.sa-bigletter');
  const pic=document.querySelector('.sa-pic img');
  const g=e=>e?{w:Math.round(e.getBoundingClientRect().width),h:Math.round(e.getBoundingClientRect().height),fs:getComputedStyle(e).fontSize,t:(e.textContent||'').trim().slice(0,3)}:null;
  return {big:g(bl),pic:g(pic)};
});
console.log('M',JSON.stringify(m));
await p.screenshot({path:`/tmp/listen-fix-${W}.png`});
await br.close(); srv.kill();
