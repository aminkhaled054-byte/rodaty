import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9420'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage();
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9420/index.html#/dars/kg1-ar-letters/0',{waitUntil:'domcontentloaded'}); await sleep(3500);
const out=await p.evaluate(()=>{
  try{
    const qs=window.DuelOnline.buildQuestions(5, 12345);
    return qs.map(q=>({show:q.show, answer:q.answer, choices:q.choices, n:q.choices.length, once:q.choices.filter(c=>c===q.answer).length}));
  }catch(e){ return 'ERR '+e; }
});
console.log(JSON.stringify(out,null,1).slice(0,1200));
await br.close(); srv.kill();
