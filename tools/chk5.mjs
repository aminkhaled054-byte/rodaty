import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9350'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(600);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:420,height:700,deviceScaleFactor:2,hasTouch:true,isMobile:true});
await p.goto('http://127.0.0.1:9350/tools/m33.html',{waitUntil:'domcontentloaded'}); await sleep(1000);
console.log(JSON.stringify(await p.evaluate(()=>({LT:!!window.LT_STROKES, n: window.LT_STROKES?Object.keys(window.LT_STROKES).length:0, ST:!!window.STROKES, has: !!(window.STROKES&&window.STROKES['ء'])}))));
await br.close(); srv.kill();
