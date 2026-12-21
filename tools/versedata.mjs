import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9300, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4000);
console.log('V ' + JSON.stringify(await page.evaluate(()=>{
  const out=[];
  JSON.stringify((typeof CURRICULUM!=='undefined')?CURRICULUM:null, function(k,v){
    if(v && /^pre-sur-/.test(String(v.id||'')) && v.blocks) out.push({id:v.id, gameKeys:v.game?Object.keys(v.game):null, verse:v.game&&v.game.verse? (Array.isArray(v.game.verse)? v.game.verse.slice(0,6) : Object.keys(v.game.verse)) : null});
    return v;
  });
  return out.slice(0,2);
})));
await br.close(); srv.kill();
