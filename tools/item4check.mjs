import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='11003';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(900);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--mute-audio']});
const p=await br.newPage();
await p.setViewport({width:360,height:791,deviceScaleFactor:3,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1500);
const data=await p.evaluate(()=>{
  const list=(typeof CURRICULUM!=='undefined')?CURRICULUM:[];
  let book=null;
  list.forEach(lv=>(lv.subjects||[]).forEach(su=>(su.books||[]).forEach(b=>{ if(b.id==='kg1-ar-letters') book=b; })));
  const pick=(id)=>{ const L=(book.lessons||[]).find(x=>x.id===id); if(!L) return null;
    const wb=(L.blocks||[]).find(b=>b.t==='words');
    return {id, letter:L.letter, word:(L.game&&L.game.build&&L.game.build.word)||'', findQ:L.findQ||null, items:(wb&&wb.items)||[]}; };
  return {n:(book.lessons||[]).length, a:pick('kg1-ar-let-29'), b:pick('kg1-ar-let-30'), c:pick('kg1-ar-let-31'), d:pick('kg1-ar-let-32')};
});
console.log(JSON.stringify(data,null,1));
// الدرس ٢٩ على الشاشة
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(3000);
console.log('screen29:', JSON.stringify(await p.evaluate(()=>({h:(document.querySelector('.page-title')||{}).textContent||'',
  txt:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,150)}))));
await br.close(); srv.kill();
