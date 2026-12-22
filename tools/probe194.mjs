import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10271';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,110)));
await bootGuest(p,BASE); await sleep(1500);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3200);
const before=await p.evaluate(()=>({rows:document.querySelectorAll('.lk-praise').length, floating:document.querySelectorAll('.lk-bubble,.level-kid').length}));
console.log('قبل أي فعل:', JSON.stringify(before));
const after=await p.evaluate(()=>{ try{ window.Praise.show(); }catch(e){ return {err:String(e)}; }
  return new Promise(res=>setTimeout(()=>{ const r=document.querySelector('.lk-praise');
    res({rows:document.querySelectorAll('.lk-praise').length, floating:document.querySelectorAll('.lk-bubble,.level-kid').length,
      text:r?(r.innerText||'').trim():null, face:r?!!r.querySelector('img'):null,
      rect:r?(x=>[Math.round(x.x),Math.round(x.y),Math.round(x.width),Math.round(x.height)])(r.getBoundingClientRect()):null}); },600)); });
console.log('بعد حدث مدح حقيقي:', JSON.stringify(after));
await p.screenshot({path:'/tmp/praise-inlesson-390.png'});
await br.close(); srv.kill();
