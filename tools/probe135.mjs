import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9981';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for(const [W,H] of [[768,1366],[1440,900],[390,844]]){
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:W<500,hasTouch:W<500});
  await bootGuest(p,`http://127.0.0.1:${PORT}`);
  await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/test/kg1-ar-let-01';}); await sleep(2800);
  const t=await p.evaluate(()=>{const q=document.querySelector('.ts-q');const r=q.getBoundingClientRect();
    return {w:Math.round(r.width),left:Math.round(r.left),top:Math.round(r.top),vh:innerHeight}});
  // بادج «من هنا»
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters';}); await sleep(2400);
  const pins=await p.evaluate(()=>[...document.querySelectorAll('.dc-pin')].map(e=>e.closest('.dars-card')?.querySelector('.dc-t')?.textContent||'?'));
  console.log(W,'TEST',JSON.stringify(t),'PINS',JSON.stringify(pins));
  await p.screenshot({path:`/tmp/big2-${W}-test.png`});
  await p.close();
}
await br.close(); srv.kill();
