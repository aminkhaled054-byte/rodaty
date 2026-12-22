/* سلسلة الآباء من كارت خطوة النطق لحد body — display/flex/height/min-height */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10454';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1000);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--use-fake-ui-for-media-stream']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(700);
await p.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await sleep(2600);
await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal')].find(b=>b.offsetParent&&b.getBoundingClientRect().height>10); if(g) g.click();});
await sleep(9500);
await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); await sleep(1200);
const d=await p.evaluate(()=>{
  const c=[...document.querySelectorAll('.step-card')].find(x=>x.getBoundingClientRect().height>20);
  if(!c) return {none:true};
  const out=[]; let n=c;
  while(n && n!==document.documentElement){
    const cs=getComputedStyle(n); const r=n.getBoundingClientRect();
    out.push({el:n.tagName+'.'+String(n.className||'').trim().replace(/\s+/g,'.'),
      disp:cs.display, dir:cs.flexDirection, flex:cs.flex, jc:cs.justifyContent, ai:cs.alignItems,
      h:cs.height, mh:cs.minHeight, maxh:cs.maxHeight, pos:cs.position,
      rect:[Math.round(r.top),Math.round(r.bottom),Math.round(r.height)]});
    n=n.parentElement;
  }
  const tab=document.getElementById('tabs'); const foot=document.querySelector('.steps-foot');
  return {chain:out, vh:innerHeight, tabTop:tab?Math.round(tab.getBoundingClientRect().top):null,
    footTop:foot?Math.round(foot.getBoundingClientRect().top):null, footH:foot?Math.round(foot.offsetHeight):null};
});
console.log(JSON.stringify(d,null,1));
await br.close(); srv.kill(); process.exit(0);
