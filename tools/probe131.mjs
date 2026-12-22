import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9998';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/test/kg1-ar-let-01';}); await sleep(3000);
await p.evaluate(()=>{try{window.Praise&&Praise.show&&Praise.show()}catch(e){}}); await sleep(600);
const m=await p.evaluate(()=>{
  const out=[];
  document.querySelectorAll('body *').forEach(e=>{
    const t=(e.textContent||'').trim();
    if(/أنت بطل|شاطر يا|برافو يا/.test(t) && t.length<40){
      const r=e.getBoundingClientRect(); const cs=getComputedStyle(e);
      out.push({cls:e.className,t:t.slice(0,20),rect:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)],bg:cs.backgroundColor,pos:cs.position,left:cs.left,right:cs.right,maxW:cs.maxWidth,overflow:cs.overflow});
    }
  });
  return out.slice(0,4);
});
console.log('PRAISE',JSON.stringify(m,null,0).slice(0,900));
await p.screenshot({path:'/tmp/praise-bubble-390.png'});
await br.close(); srv.kill();
