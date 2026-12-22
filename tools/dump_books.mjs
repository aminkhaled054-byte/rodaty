import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10231';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage();
await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:'domcontentloaded'}); await sleep(4000);
const out=await p.evaluate(function(){ var C=eval('(typeof CURRICULUM!=="undefined")?CURRICULUM:null'); var L=[];
  C.forEach(function(lv){ (lv.subjects||[]).forEach(function(sj){ (sj.books||[]).forEach(function(bk){
    if(['kg1-adab2','kg2-manners'].indexOf(bk.id)<0) return;
    (bk.lessons||[]).forEach(function(ls,i){
      var txt=[]; (ls.blocks||[]).forEach(function(b){ if(!b) return;
        if(b.x) txt.push(Array.isArray(b.x)?b.x.join(' / '):String(b.x));
        if(b.items) txt.push(b.items.join(' / '));
        if(b.title) txt.push(b.title); });
      L.push({book:bk.id,idx:i,id:ls.id,title:ls.title||'',kind:ls.kind||'',txt:txt.join(' | ')});
    });
  }); }); });
  return L; });
fs.writeFileSync('/tmp/adab-books.json', JSON.stringify(out));
console.log('lessons', out.length);
await br.close(); srv.kill();
