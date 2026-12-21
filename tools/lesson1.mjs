import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9282, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage();
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4000);
console.log('L ' + JSON.stringify(await page.evaluate(()=>{
  try {
    const C = (typeof CURRICULUM!=='undefined')?CURRICULUM:null;
    if(!C) return {err:'no C'};
    let b=null;
    JSON.stringify(C, function(k,v){ if(v && v.id==='pre-numbers' && v.lessons) b=v; return v; });
    if(!b) return {err:'no book', topType:Object.prototype.toString.call(C), len:C.length};
    const l = b.lessons[0];
    return { bookKeys:Object.keys(b), lessonKeys:Object.keys(l), games: l.games, steps:(l.steps||[]).length, stepKeys: l.steps&&l.steps[0]?Object.keys(l.steps[0]):null, lessons: b.lessons.length };
  } catch(e){ return {err:String(e)}; }
})));
await br.close(); srv.kill();
