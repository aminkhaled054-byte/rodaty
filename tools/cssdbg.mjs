import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10855';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1000);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--mute-audio']});
const p=await br.newPage();
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(4500);
const g=await p.evaluate(()=>{
  const out={sheets:[]};
  for(const sh of document.styleSheets){
    try{ const href=sh.href||'inline'; let hit=0;
      for(const r of sh.cssRules){ if(r.cssText && r.cssText.indexOf('object-fit')>=0) hit++; }
      if(/lesson-template|responsive/.test(href)) out.sheets.push([href.split('/').pop(),hit,sh.cssRules.length]);
    }catch(e){}
  }
  const img=document.querySelector('.sa-pic img');
  out.obj=img?getComputedStyle(img).objectFit:null;
  out.inSay=img?!!img.closest('.say-along'):null;
  const sel='html body.in-lesson #app > .screen.letter-page.listen-step .step-card .say-along .sa-pic img';
  out.match=img?img.matches(sel):null;
  out.parent=img&&img.parentElement?img.parentElement.className:null;
  out.grand=img&&img.parentElement&&img.parentElement.parentElement?img.parentElement.parentElement.className:null;
  out.cardCls=img&&img.closest('.step-card')?img.closest('.step-card').className:null;
  out.pageCls=img&&img.closest('.letter-page')?img.closest('.letter-page').className:null;
  out.appChild=img&&img.closest('.letter-page')&&img.closest('.letter-page').parentElement?img.closest('.letter-page').parentElement.id:null;
  out.hits=[];
  for(const sh of document.styleSheets){
    try{ for(const r of sh.cssRules){ if(!r.selectorText) continue;
      if(r.style && r.style.getPropertyValue('object-fit') && img && img.matches(r.selectorText)){
        out.hits.push([ (sh.href||'inline').split('/').pop().slice(0,22), r.style.getPropertyValue('object-fit'), r.style.getPropertyPriority('object-fit'), r.selectorText.slice(0,90) ]);
      } } }catch(e){}
  }
  out.hits=out.hits.slice(-6);
  out.imgCls=img?img.className:null;
  out.inline=img?img.getAttribute('style'):null;
  const sa=document.querySelector('.say-along');
  out.kids=sa?[...sa.children].map(c=>[c.className,Math.round(c.getBoundingClientRect().top),Math.round(c.getBoundingClientRect().bottom),getComputedStyle(c).flex]):null;
  out.saBox=sa?[Math.round(sa.getBoundingClientRect().top),Math.round(sa.getBoundingClientRect().bottom)]:null;
  out.pics=[...document.querySelectorAll('.sa-pic')].map(e=>{const r=e.getBoundingClientRect();const c=getComputedStyle(e);
    return {vis:!!e.offsetParent, t:Math.round(r.top), b:Math.round(r.bottom), pos:c.position, flex:c.flex, st:(e.getAttribute('style')||'').slice(0,60)};});
  return out;
});
console.log(JSON.stringify(g));
srv.kill(); await br.close(); process.exit(0);
