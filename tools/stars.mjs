import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10999';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(900);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--mute-audio']});
const p=await br.newPage();
await p.setViewport({width:360,height:791,deviceScaleFactor:3,isMobile:true,hasTouch:true});
await p.goto(BASE+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});
const early=[];
for(let i=0;i<8;i++){ early.push(await p.evaluate(()=>{const e=document.getElementById('star-count'); return e?e.textContent:null;})); await sleep(300); }
await bootGuest(p,BASE); await sleep(1500);
const late=await p.evaluate(()=>{const e=document.getElementById('star-count'); return e?e.textContent:null;});
console.log('EARLY '+JSON.stringify(early)+' LATE '+JSON.stringify(late));
srv.kill(); await br.close(); process.exit(0);
