import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10025';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await bootGuest(p,BASE); await sleep(1500);
await p.evaluate(()=>{ const L=window.TEST_BANKS.kg1_ar.lessons.find(x=>x.lesson_id==='kg1-ar-let-01'); L.questions=[L.questions[0]]; });
await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(4000);
await p.evaluate(()=>{const b=[...document.querySelectorAll('.ts-opt')].find(x=>/أَسَد/.test(x.textContent)); if(b) b.click();});
await sleep(700);
const r=await p.evaluate(()=>{
  const el=document.querySelector('.lk-bubble,.praise,.pr-bubble,.praise-bubble');
  const rr=o=>o?o.getBoundingClientRect():null;
  const opts=[...document.querySelectorAll('.ts-opt')];
  const pr=rr(el);
  const hit=pr?opts.filter(o=>{const q=rr(o); return !(pr.right<q.left||pr.left>q.right||pr.bottom<q.top||pr.top>q.bottom);}).map(o=>o.textContent.trim().slice(0,8)):[];
  return {praise: pr?{t:el.textContent.trim().slice(0,18),x:Math.round(pr.x),y:Math.round(pr.y),w:Math.round(pr.width),h:Math.round(pr.height)}:null,
          opts:opts.map(o=>{const q=rr(o);return {t:o.textContent.trim().slice(0,8),y:Math.round(q.y),bottom:Math.round(q.bottom)};}),
          overlaps:hit};
});
console.log('TEST_PRAISE', JSON.stringify(r));
await p.screenshot({path:'/tmp/test-praise-390.png'});
await br.close(); srv.kill();
