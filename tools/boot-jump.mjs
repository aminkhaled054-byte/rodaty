import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=8981, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1100);
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
/* بروفايل محفوظ مستواه «pre» زي طفل أمين */
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
await page.evaluate(()=>{
  const p={id:'p1',name:'حمزة',avatar:'🦁',color:'coral',stars:37,learned:{},plays:0,games:{},level:2,curLevel:'pre',levels:null,lastBook:null,lastLesson:null,grade:null,usage:null,created:'2026-01-01'};
  localStorage.setItem('rodaty_v2', JSON.stringify({profiles:[p],currentId:'p1',sound:true}));
});
await page.goto(B+'/index.html?t='+Date.now()+'#/home',{waitUntil:'domcontentloaded'});
const samples=[];
for(let i=0;i<20;i++){
  let s;
  try { s = await page.evaluate(()=>{
    const st=window.App&&App.state?App.state.curLevel:null;
    const cards=document.querySelectorAll('.book-card,.bk-card,.dc-card,.subj-grid .cell').length;
    const firstBook=(document.querySelector('.subj-grid .cell, .book-card, .bk-card')||{}).textContent||'';
    return {t:Math.round(performance.now()), curLevel:st, cards,
      skel: !!document.querySelector('.screen-skeleton'),
      first:(firstText=>firstText.replace(/\s+/g,' ').trim().slice(0,20))(firstBook), hash:location.hash};
  }); } catch (e) { await sleep(60); continue; }
  samples.push(s);
  await sleep(90);
}
console.log(JSON.stringify(samples,null,0));
await browser.close(); srv.kill();
