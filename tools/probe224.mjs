import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10359';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1400);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(3000);
const r=await p.evaluate(()=>{
  const out={};
  try{
    const host=document.createElement('div'); host.style.cssText='position:fixed;left:0;top:0;width:380px;z-index:9999;background:#fff';
    document.body.appendChild(host);
    const w=window.FindLetter.mount(host,{letter:'ا',words:['أَسَد','سَأَلَ','قَرَأَ']});
    out.ok=!!w; out.cards=host.querySelectorAll('.fl-card').length; out.targets=host.querySelectorAll('.fl-l.is-t').length;
    out.word=host.querySelector('.fl-word')?.textContent;
    out.pic=host.querySelector('.fl-pic')?.textContent?.trim();
  }catch(e){ out.err=String(e).slice(0,200); }
  return out;
});
console.log('direct', JSON.stringify(r));
await br.close(); srv.kill();
