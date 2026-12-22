import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10160';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:1024,height:768});
await bootGuest(p,`http://127.0.0.1:${PORT}`); await sleep(1400);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3000);
const idx=await p.evaluate(()=>[...document.querySelectorAll('.step-card')].findIndex(c=>/شوف الحرف/.test(c.textContent||'')));
await p.evaluate(i=>{__lessonSteps.__show(i);},idx); await sleep(1500);
const r=await p.evaluate(()=>[...document.querySelectorAll('.say-btn,.say-again,.step-hear')].map(b=>({
  cl:b.className.slice(0,30), disp:getComputedStyle(b).display, rects:b.getClientRects().length,
  cardDisp:getComputedStyle(b.closest('.step-card')).display, idxLoaded: !!(window.Voice&&Voice.has&&Voice.has('ar-kg1-l01'))})));
console.log(JSON.stringify(r).slice(0,700));
await br.close(); srv.kill();
