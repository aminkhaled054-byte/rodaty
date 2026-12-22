import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10241';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(1200);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,110)));
await bootGuest(p,BASE); await sleep(1500);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3200);
async function probeStep(i,label){
  await p.evaluate(x=>{ try{__lessonSteps.__show(x);}catch(e){} },i); await sleep(900);
  const r=await p.evaluate(()=>{
    const before=document.querySelectorAll('.lk-bubble').length;
    try{ window.LevelKid.show({text:'برافو يا حمزة!', n:1}); }catch(e){}
    return new Promise(res=>setTimeout(()=>{
      const bubs=[...document.querySelectorAll('.lk-bubble')];
      const b=bubs[0];
      let info={before, after:bubs.length, on:b?b.className.includes('is-on'):null, rect:null, overlaps:[]};
      if(b&&b.className.includes('is-on')){
        const r=b.getBoundingClientRect();
        info.rect=[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)];
        const cands=[...document.querySelectorAll('button,.step-h,.ts-opt,.mic-card')];
        cands.forEach(el=>{ const q=el.getBoundingClientRect(); if(q.width<8||q.height<8) return;
          const ox=Math.min(r.right,q.right)-Math.max(r.left,q.left), oy=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);
          if(ox>2&&oy>2) info.overlaps.push((el.className||el.tagName).toString().slice(0,26)+':'+Math.round(ox*oy)); });
      }
      res(info);
    }, 400));
  });
  console.log(label, JSON.stringify(r));
  return r;
}
const r1=await probeStep(0,'step1');
await p.screenshot({path:'/tmp/bubble-step1-390.png'});
const r3=await probeStep(2,'step3');
await p.screenshot({path:'/tmp/bubble-step3-390.png'});
// البطاقة الفاصلة
await p.evaluate(()=>{location.hash='#/bridge/kg1-ar-let-01';}); await sleep(2500);
const rb=await p.evaluate(()=>{ try{ window.LevelKid.show({text:'برافو يا حمزة!', n:1}); }catch(e){}
  return new Promise(res=>setTimeout(()=>{ const b=[...document.querySelectorAll('.lk-bubble')];
    const praise=(document.querySelector('.br-praise,.cel-praise,.br-card')||{}).innerText||'';
    res({bubbles:b.length, on:b[0]?b[0].className.includes('is-on'):null, praiseText:String(praise).replace(/\s+/g,' ').slice(0,60)}); },500)); });
console.log('bridge', JSON.stringify(rb));
await p.screenshot({path:'/tmp/bubble-bridge-390.png'});
await br.close(); srv.kill();
