import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9968';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
const back=async()=>{await p.evaluate(()=>{const b=document.getElementById('btn-back');if(b)b.click();}); await sleep(1400); return p.evaluate(()=>location.hash);};
// A) من اللعبة
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/bridge/kg1-ar-let-01';}); await sleep(2600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/العب|اللعبة/.test(x.textContent||''));if(b)b.click();}); await sleep(2600);
console.log('BACK_FROM_GAME',await back());
// B) من قائمة الدروس
await p.evaluate(()=>{location.hash='#/lessons';}); await sleep(1800);
console.log('BACK_FROM_LESSONS',await back());
// C) من درس خطوة ١
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2600);
console.log('BACK_FROM_LESSON',await back());
// D) من الاختبار
await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
console.log('BACK_FROM_TEST',await back());
await br.close(); srv.kill();
