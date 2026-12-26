import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const CHROME='/opt/google/chrome/chrome', PORT=9483;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('node',['tools/serve-h2.mjs',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new',acceptInsecureCerts:true});
const page=await br.newPage(); await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await page.goto('https://127.0.0.1:'+PORT+'/index.html',{waitUntil:'load',timeout:45000}); await sleep(8000);
const r=await page.evaluate(()=>{ const seen={}, out=[];
  for(const e of performance.getEntriesByType('resource')){ if(seen[e.name])continue; seen[e.name]=1;
    out.push({u:e.name.replace(/^https?:\/\/[^/]+\//,'').split('?')[0], d:e.decodedBodySize||0, t:e.initiatorType}); }
  return out; });
fs.writeFileSync('/tmp/reqs.json', JSON.stringify(r,null,0));
console.log('COUNT', r.length);
await br.close(); srv.kill();
