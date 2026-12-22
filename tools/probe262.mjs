/* على ٣٦٠×٦٤٠: دوس بإيدك على «دوس واسمع» وبعدها «التالي» — حصل انتقال؟ */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10459';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:360,height:640,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await sleep(3600);
const head=async()=>p.evaluate(()=>{const c=[...document.querySelectorAll('.step-card')].find(x=>x.getBoundingClientRect().height>20); return c?(c.querySelector('.step-h')||{}).textContent:null;});
const tap=async(sel)=>{
  const r=await p.evaluate((s)=>{const b=[...document.querySelectorAll(s)].find(x=>x.offsetParent&&x.getBoundingClientRect().height>6); if(!b) return null; const q=b.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2,txt:b.textContent.trim().slice(0,20)};}, sel);
  if(!r) return null;
  await p.mouse.click(r.x,r.y); return r;
};
console.log('H0 '+await head());
console.log('TAP_LISTEN '+JSON.stringify(await tap('.step-card .btn.teal')));
await sleep(9500);
const nx=await p.evaluate(()=>{const n=document.querySelector('.steps-next'); return n?{d:n.disabled,t:n.textContent.trim(),cls:n.className}:null;});
console.log('NEXT '+JSON.stringify(nx));
console.log('TAP_NEXT '+JSON.stringify(await tap('.steps-next')));
await sleep(1500);
console.log('H1 '+await head());
await p.screenshot({path:'/tmp/t360.png'});
await br.close(); srv.kill(); process.exit(0);
