/* خريطة كل درس → مساره الحقيقي، من بيانات التطبيق نفسها (__findBook) */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
import fs from 'fs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10443';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1000);
const map=await p.evaluate(()=>{
  const seen=new Set(), books=[];
  function addBooks(f){
    if(!f||!f.level) return;
    (f.level.subjects||[]).forEach(su=>(su.books||[]).forEach(b=>{ if(!seen.has(b.id)){seen.add(b.id);books.push(b);} }));
    (f.level.extras||[]).forEach(b=>{ if(b&&b.id&&!seen.has(b.id)){seen.add(b.id);books.push(b);} });
  }
  ['kg1-manners','kg2-manners','kg1-adab2','kg1-ar-letters','pre-letters','kg1-quran','mawadi'].forEach(id=>{ try{ addBooks(window.__findBook(id)); }catch(e){} });
  const out={};
  books.forEach(b=>{
    (b.lessons||[]).forEach((ls,i)=>{ if(ls&&ls.id) out[ls.id]={book:b.id, idx:i, title:ls.title||''}; });
  });
  return {nbooks:books.length, bookids:books.map(b=>b.id), lessons:Object.keys(out).length, out};
});
fs.writeFileSync('/tmp/routes.json', JSON.stringify(map.out,null,0));
console.log('books',map.nbooks,'lessons',map.lessons);
const want=fs.readFileSync('/tmp/install.txt','utf8').split('\n').filter(Boolean);
const miss=want.filter(id=>!map.out[id]);
console.log('missing route for:',miss.length,miss.join(' '));
want.filter(id=>map.out[id]).slice(0,6).forEach(id=>console.log(id,'->',map.out[id].book+'/'+map.out[id].idx));
await br.close(); srv.kill(); process.exit(0);
