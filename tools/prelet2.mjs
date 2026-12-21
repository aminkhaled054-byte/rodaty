import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9288, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4500);
console.log('INFO ' + JSON.stringify(await page.evaluate(()=>{
  const out={startGame: typeof window.startGame, hasLG: !!window.lessonGames};
  const C=(typeof CURRICULUM!=='undefined')?CURRICULUM:null;
  let L=null;
  JSON.stringify(C,function(k,v){ if(v&&v.id==='pre-let-0'&&v.blocks) L=v; return v; });
  out.games = L?L.games:null;
  out.lessonKeys = L?Object.keys(L):null;
  let N=null;
  JSON.stringify(C,function(k,v){ if(v&&v.id==='pre-num-1'&&v.blocks) N=v; return v; });
  out.numGames = N?N.games:null;
  return out;
})));
await page.evaluate(()=>{ try{ App.go('#/dars/pre-letters/0'); }catch(e){ location.hash='#/dars/pre-letters/0'; } });
await sleep(4000);
console.log('STEPS ' + JSON.stringify(await page.evaluate(()=>{
  const cards=[...document.querySelectorAll('.step-card')];
  return { n:cards.length, keys:cards.map(c=>c.__mountKey||null), texts:cards.map(c=>(c.innerText||'').replace(/\n/g,' ').slice(0,28)) };
})));
await br.close(); srv.kill();
