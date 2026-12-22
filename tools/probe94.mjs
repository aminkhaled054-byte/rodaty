import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9901';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
await bootGuest(p,`http://127.0.0.1:${PORT}`);
const out=await p.evaluate(()=>{
  const norm=s=>String(s||'').replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627').replace(/^ال/,'').replace(/\s+/g,'');
  let bad=0,total=0,sample=null;
  for(let seed=1;seed<=40;seed++){
    const qs=DuelOnline.buildQuestions(12,seed*7919);
    qs.forEach(q=>{total++;const keys=q.choices.map(norm);if(new Set(keys).size!==keys.length){bad++;if(!sample)sample=q;}});
  }
  return {total,bad,sample};
});
console.log('DUEL',JSON.stringify(out));
await br.close(); srv.kill();
