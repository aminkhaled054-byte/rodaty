import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10446';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(800);
await p.evaluate(()=>{location.hash='#/dars/kg1-adab2/8';}); await sleep(2800);
const i=await p.evaluate(()=>{
  const im=document.querySelector('.dars-head img');
  if(!im) return {none:true};
  const chain=[]; let n=im;
  while(n && n!==document.documentElement){ const cs=getComputedStyle(n); chain.push({tag:n.tagName+'.'+(n.className||'').toString().slice(0,40), disp:cs.display, vis:cs.visibility, op:cs.opacity, w:Math.round(n.getBoundingClientRect().width)}); n=n.parentElement; }
  const cs=getComputedStyle(im);
  return {chain:chain.slice(0,8), img:{w:cs.width,h:cs.height,disp:cs.display,obj:cs.objectFit, src:im.getAttribute('src'), nat:im.naturalWidth}};
});
console.log(JSON.stringify(i,null,1));
await br.close(); srv.kill(); process.exit(0);
