import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const W=Number(process.argv[2]||390), H=Number(process.argv[3]||844), PORT='9943';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:W,height:H,deviceScaleFactor:1,isMobile:W<500,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/dars/kg1-ar-letters/0';}); await sleep(4000);
for(const i of [2,3]){
  await p.evaluate(k=>{try{window.__lessonSteps.__show(k)}catch(e){}},i); await sleep(1800);
  const m=await p.evaluate(()=>{
    const v=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
    const lock=document.querySelector('.steps-lock');
    const dots=document.querySelector('.steps-dots');
    const body=document.querySelector('.steps-body');
    const lines=[...document.querySelectorAll('.blk-lines,.lines,.blk-l,.step-card .ln')].filter(v);
    const big=[...document.querySelectorAll('.step-card')].filter(v).flatMap(c=>[...c.querySelectorAll('div,span,b,strong')].filter(e=>/^[\u0621-\u064A]$/.test((e.textContent||'').trim())&&v(e)).map(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return {t:e.textContent.trim(),w:Math.round(r.width),h:Math.round(r.height),fs:cs.fontSize,cls:e.className}}));
    const r=e=>{const b=e.getBoundingClientRect();return {top:Math.round(b.top),h:Math.round(b.height),pos:getComputedStyle(e).position,z:getComputedStyle(e).zIndex}};
    return {lock:lock?{...r(lock),txt:lock.textContent}:null,dots:dots?r(dots):null,body:body?r(body):null,glyphs:big.slice(0,8),lockParent:lock&&lock.parentElement?lock.parentElement.className:''};
  });
  console.log('STEP'+i,JSON.stringify(m).slice(0,900));
  await p.screenshot({path:`/tmp/lesson-step${i}-${W}.png`});
}
await br.close(); srv.kill();
