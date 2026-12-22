import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10009';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await sleep(1500);
await p.evaluate(()=>{ location.hash='#/test/kg1-ar-let-01'; }); await sleep(4000);
async function prompt(){ return p.evaluate(()=>(document.querySelector('.ts-p')||{}).textContent||''); }
async function clickOpt(re){ await p.evaluate((src)=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>new RegExp(src).test(x.textContent)); if(b) b.click();}, re.source); await sleep(1400); }
async function next(){ await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي|←/.test(x.textContent)&&!x.disabled); if(b) b.click();}); await sleep(1500); }
// q0: answer أَسَد ; q1: في الأول
await clickOpt(/أَسَد/); await next();
console.log('Q1', await prompt());
await clickOpt(/في الأول/); await next();
const q2=await prompt(); console.log('Q2', q2);
// count new Audio elements created by the wrong click
await p.evaluate(()=>{ window.__newAudio=0; const A=window.Audio; window.Audio=function(u){ window.__newAudio++; return new A(u); }; window.Audio.prototype=A.prototype; window.__srcs=[];
  const o=window.Voice.play.bind(window.Voice);
  window.Voice.play=function(k,op){ const r=o(k,op); setTimeout(()=>{ try{ window.__srcs.push(k+'|'+((window.__voiceAudio&&window.__voiceAudio.currentSrc)||'').split('/').pop().slice(0,32)); }catch(e){} },200); return r; }; });
await p.evaluate(()=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>/بَاء|باء/.test(x.textContent))||[...document.querySelectorAll('.ts-opt')][0]; b.click();});
await sleep(6000);
console.log('NEW_AUDIO', await p.evaluate(()=>window.__newAudio));
console.log('SRCS', JSON.stringify(await p.evaluate(()=>window.__srcs)));
console.log('STRIP', (await p.evaluate(()=>(document.querySelector('.ts-fb')||{}).textContent||'')).slice(0,70));
await br.close(); srv.kill();
