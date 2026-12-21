import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9295, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4200);
console.log('DUP ' + JSON.stringify(await page.evaluate(()=>{
  const hits=[];
  JSON.stringify((typeof CURRICULUM!=='undefined')?CURRICULUM:null, function(k,v){
    if(v && v.id==='pre-let-0' && v.blocks) hits.push({games:v.games||null, keys:Object.keys(v)});
    return v;
  });
  return {n:hits.length, hits};
})));
await br.close(); srv.kill();
