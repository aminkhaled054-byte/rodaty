import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const fx=JSON.parse(fs.readFileSync('tests/trace-fixtures.json','utf8'));
const srv=spawn('python3',['-m','http.server','9329'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:420,height:420});
await p.goto('http://127.0.0.1:9329/index.html',{waitUntil:'domcontentloaded'}); await sleep(3200);
await p.addScriptTag({url:'http://127.0.0.1:9329/trace-ink.js'}); await sleep(200);
const res=await p.evaluate((fx)=>{
  const S=360, out=[];
  for(const ch of Object.keys(fx)){
    const a=TraceInk.score(ch, fx[ch].axis, S, "'AppArabic',system-ui");
    const c=TraceInk.score(ch, fx[ch].child, S, "'AppArabic',system-ui");
    const h=TraceInk.score(ch, fx[ch].half, S, "'AppArabic',system-ui");
    out.push({ch, axis:[a.inside,a.ok], child:[c.inside,c.ok], half:[h.inside,h.ok], childRep:JSON.stringify(c.report)});
  }
  return out;
}, fx);
res.forEach(r=>console.log('FX '+JSON.stringify(r).slice(0,220)));
await br.close(); srv.kill();
