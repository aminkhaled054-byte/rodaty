import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9990';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for(const [W,H] of [[768,1366],[1440,900]]){
  const p=await br.newPage(); await p.setViewport({width:W,height:H});
  await bootGuest(p,`http://127.0.0.1:${PORT}`);
  await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/test/kg1-ar-let-01';}); await sleep(2800);
  await p.screenshot({path:`/tmp/scale-test-${W}.png`});
  await p.evaluate(()=>{location.hash='#/bridge/kg1-ar-let-01';}); await sleep(2400);
  await p.screenshot({path:`/tmp/scale-bridge-${W}.png`});
  await p.close();
}
await br.close(); srv.kill();
