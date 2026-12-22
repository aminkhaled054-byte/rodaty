import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10452';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream']});
const W=+(process.argv[2]||390), H=+(process.argv[3]||844);
const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(700);
await p.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
await sleep(9500);
await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); await sleep(1100);
const d=await p.evaluate(()=>{
  const c=[...document.querySelectorAll('.step-card')].find(x=>x.getBoundingClientRect().height>20);
  if(!c) return {none:true};
  const r=c.getBoundingClientRect();
  const im=c.querySelector('.mic-pic img');
  const ir=im?im.getBoundingClientRect():null;
  const w=c.querySelector('.tr-word');
  const tab=document.getElementById('tabs'); const tabTop=tab&&tab.getBoundingClientRect().height>4?tab.getBoundingClientRect().top:innerHeight;
  return {head:(c.querySelector('.step-h')||{}).textContent, cardH:Math.round(r.height), cardTop:Math.round(r.top), cardBottom:Math.round(r.bottom),
    pic:ir?{w:Math.round(ir.width),h:Math.round(ir.height),nat:im.naturalWidth}:null,
    word:w?w.textContent:null, skip:(()=>{const s=c.querySelector('.mic-skip');const q=s?s.getBoundingClientRect():null;return q?Math.round(q.height):null;})(),
    gapToTab:Math.round(tabTop-r.bottom), vh:innerHeight};
});
console.log(JSON.stringify(d));
await p.screenshot({path:`/tmp/mic3-${W}x${H}.png`});
await br.close(); srv.kill(); process.exit(0);
