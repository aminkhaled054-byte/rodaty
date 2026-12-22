import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10028';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,100)));
await bootGuest(p,BASE); await sleep(1500);
console.log('HDR_BEFORE', await p.evaluate(()=>{const e=document.getElementById('star-count'); return e?{t:e.textContent,w:Math.round(e.getBoundingClientRect().width)}:null}));
await p.evaluate(()=>{ const L=window.TEST_BANKS.kg1_ar.lessons.find(x=>x.lesson_id==='kg1-ar-let-01'); L.questions=[L.questions[0]]; });
await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(3500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>/أَسَد/.test(x.textContent)); if(b) b.click();});
await sleep(1500);
const hdrBox=await p.evaluate(()=>{const e=document.getElementById('star-count'); const h=document.querySelector('header'); const r=e.getBoundingClientRect(), hr=h.getBoundingClientRect(); return {star:{x:Math.round(r.x),w:Math.round(r.width),y:Math.round(r.y)}, header:{h:Math.round(hr.height),w:Math.round(hr.width)}, logo:(document.getElementById('logo')||{}).textContent};});
console.log('HDRBOX', JSON.stringify(hdrBox));
const r=await p.evaluate(()=>({
  hdr:(document.getElementById('star-count')||{}).textContent||'',
  hdrW:Math.round((document.getElementById('star-count')||{getBoundingClientRect:()=>({width:0})}).getBoundingClientRect().width),
  mystars:(document.querySelector('.ts-mystars')||{}).textContent||'',
  stars:(document.querySelector('.ts-cel .stars')||{}).textContent||''
}));
console.log('RESULT', JSON.stringify(r));
await p.screenshot({path:'/tmp/stars-words-390.png'});
await br.close(); srv.kill();
