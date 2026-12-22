/* خطوة النطق على ٣٦٠×٦٤٠: ندخل من ٨٤٤ وبعدين نصغّر */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10455';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(700);
await p.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await sleep(2600);
await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
await sleep(9000);
await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); await sleep(900);
await p.setViewport({width:360,height:640,isMobile:true,hasTouch:true}); await sleep(1500);
const d=await p.evaluate(()=>{
  const c=[...document.querySelectorAll('.step-card')].find(x=>x.getBoundingClientRect().height>20);
  if(!c) return {none:true, hash:location.hash};
  const r=c.getBoundingClientRect();
  const kids=[...c.children].map(k=>{const q=k.getBoundingClientRect();const cs=getComputedStyle(k);return {cls:(k.className||'').toString().slice(0,26), top:Math.round(q.top), bottom:Math.round(q.bottom), h:Math.round(q.height), disp:cs.display};});
  const cardTop=Math.round(r.top), cardBottom=Math.round(r.bottom);
  const out=kids.filter(k=>k.disp!=='none' && (k.top < cardTop-1 || k.bottom > cardBottom+1));
  return {head:(c.querySelector('.step-h')||{}).textContent, card:[cardTop,cardBottom,Math.round(r.height)], kids, outside:out, vh:innerHeight,
    scroll:c.scrollHeight-c.clientHeight};
});
console.log(JSON.stringify(d,null,0));
await p.screenshot({path:'/tmp/mic-360x640.png'});
await br.close(); srv.kill(); process.exit(0);
