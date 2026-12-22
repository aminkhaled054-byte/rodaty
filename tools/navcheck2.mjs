import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='11013';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(900);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--mute-audio']});
const p=await br.newPage();
await p.setViewport({width:360,height:791,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1500);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(4000);
const st=async(tag)=>console.log(tag, JSON.stringify(await p.evaluate(()=>({
  h:location.hash, step:(window.Nav&&Nav.step!=null)?Nav.step:'?',
  title:(document.querySelector('.step-h')||{}).textContent||'',
  dots:[...document.querySelectorAll('.steps-dots .step-dot')].map(d=>d.getAttribute('data-step')).join(',')
}))));
await st('start');
await p.evaluate(()=>{try{window.__lessonSteps.__show(2);}catch(e){}}); await sleep(1800); await st('show2');
await p.evaluate(()=>{try{window.__lessonSteps.__show(3);}catch(e){}}); await sleep(1800); await st('show3');
await p.evaluate(()=>{try{Nav.back();}catch(e){}}); await sleep(1500); await st('backA');
await p.evaluate(()=>{try{Nav.back();}catch(e){}}); await sleep(1500); await st('backB');
await p.evaluate(()=>{try{Nav.back();}catch(e){}}); await sleep(1500); await st('backC');
await p.evaluate(()=>{try{Nav.back();}catch(e){}}); await sleep(1500); await st('backD');
console.log('navkeys:', await p.evaluate(()=>window.Nav?Object.keys(Nav).join(','):'none'));
await br.close(); srv.kill();
