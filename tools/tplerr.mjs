import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const [W,H,TB,TAG]=[+process.argv[2],+process.argv[3],+(process.argv[4]||0),process.argv[5]||'w'];
const PORT=String(10700+Math.floor(Math.random()*80));
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1000);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const p=await br.newPage();
await p.evaluateOnNewDocument((tb)=>{try{Object.defineProperty(window.visualViewport,'height',{configurable:true,get:()=>window.innerHeight-tb});}catch(e){}},TB);
await p.setViewport({width:W,height:H,isMobile:W<500,hasTouch:true});
try{
  await bootGuest(p,BASE); await sleep(1200);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/1';}); await sleep(5000);
  await p.evaluate(()=>{const d=document.querySelector('.steps-dots .step-dot[data-step="4"]'); if(d) d.click();}); await sleep(2600);
  // دوس على الاختيارات الغلط واحد ورا التاني لحد ما رسالة الغلط تظهر
  for(let i=0;i<4;i++){
    const has=await p.evaluate(()=>[...document.querySelectorAll('.fl-say.is-wrong')].some(e=>e.offsetParent));
    if(has) break;
    const box=await p.evaluate((k)=>{const h=[...document.querySelectorAll('.fl-card,.fl-hit')].filter(x=>x.offsetParent&&x.getBoundingClientRect().width>40); const e=h[k]; if(!e) return null; const r=e.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2];},i);
    if(box){ await p.mouse.click(box[0],box[1]); }
    await sleep(1600);
  }
  const g=await p.evaluate(()=>{
    const el=[...document.querySelectorAll('.fl-say')].filter(e=>e.offsetParent&&e.getBoundingClientRect().width>0)[0];
    if(!el) return {err:'no fl-say'};
    const tn=[...el.childNodes].find(n=>n.nodeType===3&&n.textContent.trim().length>2);
    if(!tn) return {err:'no text', html:el.innerHTML.slice(0,80)};
    const c=el.getBoundingClientRect();
    const r1=document.createRange(); r1.setStart(tn,0); r1.setEnd(tn,1);
    const r2=document.createRange(); r2.setStart(tn,tn.length-1); r2.setEnd(tn,tn.length);
    const a=r1.getBoundingClientRect(), b=r2.getBoundingClientRect();
    const cs=getComputedStyle(el);
    return {txt:tn.textContent.trim().slice(0,70), len:tn.textContent.length,
      box:[Math.round(c.left),Math.round(c.right),Math.round(c.top),Math.round(c.bottom),Math.round(c.width)],
      first:[Math.round(a.left),Math.round(a.right)], last:[Math.round(b.left),Math.round(b.right)],
      inside:(a.left>=c.left-0.5&&b.right<=c.right+0.5),
      scroll:[el.scrollWidth,el.scrollHeight], client:[el.clientWidth,el.clientHeight],
      clip:cs.overflow, ws:cs.whiteSpace, ta:cs.textAlign};
  });
  console.log(TAG+' '+JSON.stringify(g));
  await p.screenshot({path:`/tmp/${TAG}.png`});
}catch(e){console.log(TAG+' ERR '+String(e).slice(0,120));}
srv.kill(); await br.close(); process.exit(0);
