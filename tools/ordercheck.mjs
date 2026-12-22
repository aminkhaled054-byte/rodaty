import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='11001';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(900);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--mute-audio']});
const p=await br.newPage();
await p.setViewport({width:360,height:791,deviceScaleFactor:1});
await p.evaluateOnNewDocument(()=>{
  try{
    if(localStorage.getItem('rodaty.order.v2')==='1') return;   // مرة واحدة بس (الصفحة بتعمل reload)
    localStorage.setItem('rodaty_lstar_kidX__dars:kg1-ar-letters:3','1');   // قديم: فهرس ٣ = ج
    localStorage.setItem('rodaty_lstar_kidX__dars:kg1-ar-letters:27','1');  // قديم: فهرس ٢٧ = ي
    localStorage.setItem('rodaty_lstar_kidX__dars:kg1-ar-numbers:2','1');   // كتاب مش حروف
  }catch(e){}
});
await bootGuest(p,BASE); await sleep(2000);
const out=await p.evaluate(()=>{
  const lstar=[]; for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i); if(k&&k.indexOf('rodaty_lstar_')===0) lstar.push(k);}
  const ord={};
  const list=(typeof CURRICULUM!=='undefined')?CURRICULUM:[];
  list.forEach(lv=>(lv.subjects||[]).forEach(su=>(su.books||[]).forEach(b=>{
    if(b.lessons&&/letters$/.test(b.id)) ord[b.id]=b.lessons.map(L=>(L.letter||'?')).join(' ');
  })));
  return {order:ord, v2:window.__orderV2||null, letterOrder:window.__letterOrder||null,
    lstar:lstar.sort(), flag:localStorage.getItem('rodaty.order.v2')};
});
console.log(JSON.stringify(out,null,1));
// سكرين شاشة الحروف
await p.evaluate(()=>{location.hash='#/book/kg1-ar-letters';}); await sleep(2500);
await p.setViewport({width:360,height:791,deviceScaleFactor:3,isMobile:true,hasTouch:true});
await sleep(800);
await p.screenshot({path:'/tmp/v971-letters.png'});
console.log('shot');
await br.close(); srv.kill();
