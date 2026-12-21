import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9335'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(600);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:700,height:420,deviceScaleFactor:2});
await p.goto('http://127.0.0.1:9335/test-glyph.html',{waitUntil:'load'}); await sleep(600);
await p.screenshot({path:'/downloads/tour/test-glyph.png'});
await br.close(); srv.kill(); console.log('shot');
