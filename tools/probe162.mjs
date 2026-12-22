import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10022';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await bootGuest(p,BASE); await sleep(1500);
// لعبة «فين حرف أ» من كارت الألعاب
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3000);
await p.evaluate(()=>{ try{ const w=window.__lessonSteps; const n=w.__count(); for(let k=0;k<n;k++){ try{w.__complete(k);}catch(e){} } w.__show(n-1); }catch(e){} });
await sleep(2500);
// دوّر على كارت اللعبة ودوس اختيار غلط
const res=await p.evaluate(async ()=>{
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  let host=document.querySelector('.step-pos')||document.body;
  let btns=[...document.querySelectorAll('button.opt')];
  if(!btns.length){ // جرّب نفتح خطوة اللعبة
    try{ const w=window.__lessonSteps; w.__show(3); }catch(e){}
    await wait(1500);
    btns=[...document.querySelectorAll('button.opt')];
  }
  if(!btns.length) return {no:true};
  const wrong=btns.find(b=>!/أ/.test(b.textContent))||btns[0];
  wrong.click();
  await wait(900);
  const fb=document.querySelector('.play-fb');
  return { clicked: wrong.textContent.trim(), strip: fb?fb.textContent.trim():null, opts: btns.map(b=>b.textContent.trim()) };
});
console.log('GAME_WRONG', JSON.stringify(res));
await br.close(); srv.kill();
