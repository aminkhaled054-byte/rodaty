/* يسأل التطبيق نفسه: كل كتاب وكل درس جواه، بأي مسار */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10441';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
const tree=await p.evaluate(()=>{
  const out=[];
  const C=window.CURRICULUM||window.__CURRICULUM||null;
  function walk(book){
    (book.lessons||book.units||[]).forEach((ls,i)=>{
      if(ls && ls.id) out.push({book:book.id, idx:i, id:ls.id, title:ls.title||''});
      else if(ls && ls.lessons) ls.lessons.forEach((l2,j)=>{ if(l2&&l2.id) out.push({book:book.id, idx:(ls.start||i)+j, id:l2.id, title:l2.title||''}); });
    });
  }
  if(C){ C.forEach(lv=>(lv.subjects||[]).forEach(su=>(su.books||[]).forEach(walk))); C.forEach(lv=>(lv.extras||[]).forEach(walk)); }
  return {hasC:!!C, keys:Object.keys(window).filter(k=>/CURRIC|BOOK|SUBJ/i.test(k)).slice(0,20), n:out.length, sample:out.slice(0,6), ids:out.map(x=>x.id)};
});
console.log(JSON.stringify(tree,null,1).slice(0,1200));
require('fs').writeFileSync('/tmp/tree231.json', JSON.stringify(tree));
await br.close(); srv.kill(); process.exit(0);
