import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10024';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await bootGuest(p,BASE); await sleep(1500);
await p.evaluate(()=>{location.hash='#/bridge/kg1-ar-let-01';}); await sleep(4000);
const st=await p.evaluate(()=>{
  const ov=document.querySelector('.br-game-ov');
  const card=document.querySelector('.br-card');
  const opts=[...document.querySelectorAll('.br-game-ov .opt, .opt')];
  const r=o=>o?o.getBoundingClientRect():null;
  return {
    h1:(document.querySelector('.br-h')||{}).textContent||'',
    sub:(document.querySelector('.br-s')||{}).textContent||'',
    ovDisplay: ov?getComputedStyle(ov).display:null,
    ovRect: ov?{w:Math.round(r(ov).width),h:Math.round(r(ov).height)}:null,
    cardRect: card?{w:Math.round(r(card).width),h:Math.round(r(card).height)}:null,
    opts: opts.map(o=>({t:o.textContent.trim().slice(0,10), bottom:Math.round(r(o).bottom), w:Math.round(r(o).width)})),
    prompt:(document.querySelector('.br-game-ov .eng-h, .eng-h, .g-p')||{}).textContent||''
  };
});
console.log('BRIDGE', JSON.stringify(st));
await sleep(600);
await p.screenshot({path:'/tmp/bridge-390.png'});
await p.evaluate(()=>{const b=[...document.querySelectorAll('.opt')].find(x=>x.textContent.trim()==='أ'); if(b) b.click();});
await sleep(900);
await p.screenshot({path:'/tmp/bridge-praise.png'});
const pr=await p.evaluate(()=>{
  const el=document.querySelector('.lk-bubble,.praise,.pr-bubble,.praise-bubble');
  const opts=[...document.querySelectorAll('.opt')];
  const r=o=>o?o.getBoundingClientRect():null;
  return {praise: el?{t:el.textContent.trim().slice(0,20), rect:{x:Math.round(r(el).x),y:Math.round(r(el).y),w:Math.round(r(el).width),h:Math.round(r(el).height)}}:null,
          opts: opts.map(o=>({t:o.textContent.trim().slice(0,6), x:Math.round(r(o).x), y:Math.round(r(o).y), w:Math.round(r(o).width), h:Math.round(r(o).height)}))};
});
console.log('PRAISE', JSON.stringify(pr));
const vis=await p.evaluate(()=>{
  const ov=document.querySelector('.br-game-ov');
  const els=[...document.querySelectorAll('.br-game-ov *')].slice(0,6).map(e=>{const r=e.getBoundingClientRect();return {c:e.className&&e.className.toString().slice(0,18),w:Math.round(r.width),h:Math.round(r.height),x:Math.round(r.x),y:Math.round(r.y)};});
  return {ovBg:ov?getComputedStyle(ov).backgroundColor:null, ovZ:ov?getComputedStyle(ov).zIndex:null, els, scrollY:Math.round(scrollY)};
});
console.log('VIS', JSON.stringify(vis));
await br.close(); srv.kill();
