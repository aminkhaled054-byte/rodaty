import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10170';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:1024,height:768});
await bootGuest(p,`http://127.0.0.1:${PORT}`); await sleep(1400);
for (const id of ['kg1-ar-num-01','kg1-qur-01','kg1-quran-1','pre-col-0']){
  await p.evaluate(x=>{location.hash='#/bridge/'+x;},id); await sleep(2500);
  const r=await p.evaluate(()=>({t:(document.body.innerText||'').replace(/\n+/g,' | ').slice(0,260),
    ge:document.querySelectorAll('.ge-host').length, gec:document.querySelector('.ge-host')?document.querySelector('.ge-host').childElementCount:null,
    brg:document.querySelectorAll('.br-game-card').length}));
  console.log(id, JSON.stringify(r));
}
await br.close(); srv.kill();
