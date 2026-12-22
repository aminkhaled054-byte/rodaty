import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10055';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage();
await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:'domcontentloaded'}); await sleep(4000);
const r=await p.evaluate(()=>{ const C=eval('(typeof CURRICULUM!=="undefined")?CURRICULUM:null');
  return {keys:Object.keys(C[1]), sample:JSON.stringify(C[1]).slice(0,300),
   winCur: (window.CURRICULUM? 'yes':'no'),
   books: (function(){ try{ return eval('(typeof BOOKS!=="undefined")?Object.keys(BOOKS):null'); }catch(e){ return 'err'; } })()}; });
console.log(JSON.stringify(r).slice(0,1200));
await br.close(); srv.kill();
