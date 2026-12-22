import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10321';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,`http://127.0.0.1:${PORT}`); await sleep(1500);
await p.evaluate(()=>{location.hash='#/dars/kg1-adab2/11';}); await sleep(2600);
const r=await p.evaluate(()=>{
  const el=document.querySelector('.step-pic');
  const head=document.querySelector('.dars-head .lesson-pic');
  function info(e){ if(!e) return null; const cs=getComputedStyle(e); const q=e.getBoundingClientRect();
    return {cls:e.className, inline:e.getAttribute('style'), w:cs.width, h:cs.height, maxH:cs.maxHeight, minH:cs.minHeight, flex:cs.flex, rect:[Math.round(q.width),Math.round(q.height)],
      parent:(e.parentElement||{}).className}; }
  // هل القاعدة موجودة في الـCSS المحمّل؟
  let found=0; try{ for(const sh of document.styleSheets){ try{ for(const ru of sh.cssRules){ if(ru.selectorText&&/\.step-pic\b/.test(ru.selectorText)) found++; } }catch(e){} } }catch(e){}
  return {pic:info(el), html:(el?el.outerHTML.slice(0,160):null), count:document.querySelectorAll('.step-pic').length, head:info(head), rules:found};
});
console.log(JSON.stringify(r,null,1).slice(0,1200));
await br.close(); srv.kill();
