import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9984';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:1440,height:900});
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/test/kg1-ar-let-01';}); await sleep(2800);
console.log(JSON.stringify(await p.evaluate(()=>{
  const s=document.querySelector('.ts-screen');
  const kids=[...s.children].map(c=>{const r=c.getBoundingClientRect();const cs=getComputedStyle(c);return {cls:c.className||c.tagName,w:Math.round(r.width),h:Math.round(r.height),top:Math.round(r.top),disp:cs.display,flex:cs.flex}});
  const q=document.querySelector('.ts-q'); const rq=q.getBoundingClientRect();
  const chain=[]; let e=q; while(e && e!==document.body){const r=e.getBoundingClientRect();chain.push((e.className||e.tagName)+' '+Math.round(r.height)+'@'+Math.round(r.top));e=e.parentElement;}
  return {screen:[Math.round(s.getBoundingClientRect().height),Math.round(s.getBoundingClientRect().top)],kids,q:[Math.round(rq.width),Math.round(rq.height),Math.round(rq.top)],chain:chain.slice(0,6)};
})).slice(0,900));
await br.close(); srv.kill();
