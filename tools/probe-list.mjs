import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9354'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(600);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage();
await p.goto('http://127.0.0.1:9354/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
console.log(JSON.stringify(await p.evaluate(()=>{
  const A = window.AR_LESSONS_KG1||[];
  var bk=null; (window.CURRICULUM||[]).forEach(function(lv){ (lv.subjects||[]).forEach(function(su){ (su.books||[]).forEach(function(b){ if(b.id==='kg1-ar-letters') bk=b; }); }); });
  return {n:A.length, letters:A.map(x=>x.letter).join(''), specs:(window.LETTER_SPECS||[]).length,
          bookLen: bk&&bk.lessons?bk.lessons.length:-1, bookLetters: bk&&bk.lessons?bk.lessons.map(function(x){return x.letter||'?';}).join(''):''};
})));
await br.close(); srv.kill();
