import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10329';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1300);
await p.evaluate(()=>{location.hash='#/dars/kg1-adab2/11';}); await sleep(2600);
const dump=()=>{const b=document.querySelector('.steps-body'); const vis=[...b.children].filter(c=>c.getBoundingClientRect().height>1)[0];
  const bs=getComputedStyle(b); const cs=vis?getComputedStyle(vis):null; const rb=b.getBoundingClientRect(); const rv=vis?vis.getBoundingClientRect():null;
  return {body:{h:Math.round(rb.height),top:Math.round(rb.top),disp:bs.display,dir:bs.flexDirection,jc:bs.justifyContent,ai:bs.alignItems,padT:bs.paddingTop,padB:bs.paddingBottom,ov:bs.overflow},
    vis:{cls:vis?vis.className:'-',h:rv?Math.round(rv.height):0,top:rv?Math.round(rv.top):0,mt:cs?cs.marginTop:'-',mb:cs?cs.marginBottom:'-',pos:cs?cs.position:'-'},
    kids:[...b.children].map(c=>[c.className.slice(0,26),Math.round(c.getBoundingClientRect().height),getComputedStyle(c).display])};};
console.log('S1', JSON.stringify(await p.evaluate(dump)));
for (let st=2; st<=3; st++){
  await p.evaluate(()=>{const g=[...document.querySelectorAll('.step-card .btn.teal.wide')].find(b=>b.getBoundingClientRect().height>10); if(g) g.click();});
  await sleep(1200);
  const moved=await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled){n.click(); return true;} return false;});
  if(!moved){ await sleep(9000); await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(n&&!n.disabled) n.click();}); }
  await sleep(1800);
  console.log('S'+st, JSON.stringify(await p.evaluate(dump)));
}
await br.close(); srv.kill();
