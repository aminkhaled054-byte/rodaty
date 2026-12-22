import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10221';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage();
await p.goto(`http://127.0.0.1:${PORT}/index.html`,{waitUntil:'domcontentloaded'}); await sleep(4000);
const out=await p.evaluate(()=>{ const C=eval('(typeof CURRICULUM!=="undefined")?CURRICULUM:null'); const L=[];
  C.forEach(function(lv){ (lv.subjects||[]).forEach(function(sj){ (sj.books||[]).forEach(function(bk){ (bk.lessons||[]).forEach(function(ls,i){
    const words=[];
    (ls.blocks||[]).forEach(b=>{ if(b&&b.t==='words'&&b.items) b.items.forEach(x=>{ const m=/[:：]\s*(.+)$/.exec(String(x)); if(m) words.push(m[1].trim()); }); });
    L.push({level:lv.id,book:bk.id,idx:i,id:ls.id,kind:ls.kind||'',letter:ls.letter||'',title:ls.title||'',
      say:(ls.game&&ls.game.find&&ls.game.find.say_key)||null, word:(ls.game&&ls.game.build&&ls.game.build.word)||null,
      wkey:(ls.game&&ls.game.build&&ls.game.word_key)||null, words:words.slice(0,6), games:(ls.games||[]).map(g=>g&&g.key).filter(Boolean)});
  }); }); }); });
  return L; });
fs.writeFileSync('/tmp/lessons.json', JSON.stringify(out));
console.log('lessons', out.length);
await br.close(); srv.kill();
