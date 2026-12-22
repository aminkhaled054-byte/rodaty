import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10003';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await sleep(4000);
await p.evaluate(()=>{try{window.__lessonSteps.__show(2)}catch(e){}}); await sleep(2000);
const m=await p.evaluate(()=>{
  const c=[...document.querySelectorAll('canvas')].filter(x=>{const r=x.getBoundingClientRect();return r.width>50})[0];
  if(!c) return {no:true};
  const ctx=c.getContext('2d'); const d=ctx.getImageData(0,0,c.width,c.height).data;
  let green=null, ink=[1e9,1e9,-1e9,-1e9];
  for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2){
    const i=(y*c.width+x)*4, r=d[i],g=d[i+1],b=d[i+2],a=d[i+3];
    if(a>40){
      if(r<120&&g>120&&b<140){ if(!green||y<green[1]) green=[x,y]; }
      if(r<200&&g<200&&b<200){ if(x<ink[0])ink[0]=x; if(y<ink[1])ink[1]=y; if(x>ink[2])ink[2]=x; if(y>ink[3])ink[3]=y; }
    }
  }
  return {canvas:[c.width,c.height],marker:green,ink, dpr:devicePixelRatio, maskbox:c.getAttribute('data-maskbox')||null, guide:c.getAttribute('data-guide')||null, cls:c.className||null};
});
console.log('STEP3_GUIDE',JSON.stringify(m));
await p.screenshot({path:'/tmp/step3-start.png'});
await br.close(); srv.kill();
