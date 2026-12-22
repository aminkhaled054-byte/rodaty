import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10503';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1200);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const p=await br.newPage();
await p.setViewport({width:360,height:655,isMobile:true,hasTouch:true});
try{
  await bootGuest(p,BASE); await sleep(1500);
  await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/28';}); await sleep(4500);
  const say=await p.evaluate(()=>{const b=[...document.querySelectorAll('.say-again,.btn')].filter(x=>x.offsetParent).find(x=>/اسمع تاني/.test(x.textContent)); if(!b) return null; const q=b.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2};});
  console.log('SAY '+JSON.stringify(say));
  if(say){
    for(let i=0;i<5;i++){ await p.mouse.click(say.x,say.y); await sleep(180); }
    const c1=await p.evaluate(()=>({live:window.__audioLiveCount?window.__audioLiveCount():null, playing:window.__audioPlaying?window.__audioPlaying():null}));
    console.log('AFTER5 '+JSON.stringify(c1));
    await sleep(700);
    const c2=await p.evaluate(()=>({live:window.__audioLiveCount?window.__audioLiveCount():null}));
    console.log('AFTER5b '+JSON.stringify(c2));
  }
  /* دوس على كارت/زرار تاني والصوت شغال */
  const other=await p.evaluate(()=>{const b=[...document.querySelectorAll('.step-card .btn,.btn')].filter(x=>x.offsetParent&&!/اسمع تاني/.test(x.textContent))[0]; if(!b) return null; const q=b.getBoundingClientRect(); return {x:q.left+q.width/2,y:q.top+q.height/2,t:b.textContent.trim().slice(0,12)};});
  if(other){ await p.mouse.click(other.x,other.y); await sleep(250); }
  console.log('AFTER_OTHER '+JSON.stringify(await p.evaluate(()=>({live:window.__audioLiveCount?window.__audioLiveCount():null, t:null}))));
  /* هندسة خطوة ١ */
  const geo=async(tag)=>p.evaluate((t)=>{
    const R=e=>{if(!e) return null; const q=e.getBoundingClientRect(); return {t:Math.round(q.top),b:Math.round(q.bottom),h:Math.round(q.height)};};
    const foot=document.querySelector('.steps-foot'); const sa=document.querySelector('.say-again'); const card=document.querySelector('.step-card');
    return {tag:t, vh:innerHeight, foot:R(foot), say:R(sa), card:R(card), footOutside: foot? Math.max(0, Math.round(foot.getBoundingClientRect().bottom-innerHeight)):null, scrollH:document.documentElement.scrollHeight};
  }, tag);
  console.log('GEO655 '+JSON.stringify(await geo('655')));
  await p.setViewport({width:360,height:640,isMobile:true,hasTouch:true}); await sleep(1200);
  console.log('GEO640 '+JSON.stringify(await geo('640')));
  await p.screenshot({path:'/tmp/pre360-640.png'});
}catch(e){ console.log('ERR '+String(e).slice(0,140)); }
srv.kill(); await br.close(); process.exit(0);
