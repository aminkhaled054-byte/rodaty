/* كل كتاب: مساره ومعرّفات دروسه بالترتيب، من شاشة التطبيق نفسها */
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
import fs from 'fs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10442';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1000);
const books=['kg1-manners','kg2-manners','kg1-adab2','mawadi','kg1-quran','kg2-quran','kg1-ar-letters','kg2-ar-letters','pre-letters'];
const res={};
for(const b of books){
  await p.evaluate(id=>{location.hash='#/dars/'+id;}, b); await sleep(2200);
  res[b]=await p.evaluate(()=>{
    const tiles=[...document.querySelectorAll('[data-ls-id]')].map(e=>e.getAttribute('data-ls-id'));
    return {hash:location.hash, tiles, h1:(document.querySelector('h1,h2,.book-t')||{}).textContent||''};
  });
}
fs.writeFileSync('/tmp/books232.json', JSON.stringify(res,null,1));
console.log(Object.entries(res).map(([k,v])=>k+': '+v.tiles.length+' ['+v.tiles.slice(0,4).join(',')+']').join('\n'));
await br.close(); srv.kill(); process.exit(0);
