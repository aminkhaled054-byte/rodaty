import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9979';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:768,height:1366});
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/test/kg1-ar-let-01';}); await sleep(2800);
console.log(JSON.stringify(await p.evaluate(()=>{const s=document.querySelector('.ts-screen');const cs=getComputedStyle(s);const r=s.getBoundingClientRect();
  const app=document.getElementById('app');const ca=getComputedStyle(app);
  return {cls:s.className,disp:cs.display,just:cs.justifyContent,minH:cs.minHeight,h:Math.round(r.height),top:Math.round(r.top),
    appDisp:ca.display,appH:Math.round(app.getBoundingClientRect().height),appOverflow:ca.overflowY}})));
await br.close(); srv.kill();
