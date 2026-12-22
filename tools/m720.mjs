import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10911';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1000);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const p=await br.newPage();
await p.evaluateOnNewDocument(()=>{
  window.__A=[]; const OA=window.Audio;
  window.Audio=function(src){ const a=new OA(src); try{ a.__src=String(src||''); window.__A.push(a); }catch(e){} return a; };
  window.Audio.prototype=OA.prototype;
  window.__playing=function(){ return window.__A.filter(a=>!a.paused&&!a.ended&&a.currentTime>0).map(a=>(a.__src||'').split('/').pop()); };
});
await p.setViewport({width:360,height:720,deviceScaleFactor:3,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(5200);
const g=await p.evaluate(()=>{
  const R=e=>{if(!e)return null;const q=e.getBoundingClientRect();return [Math.round(q.top),Math.round(q.bottom),Math.round(q.height)];};
  const card=document.querySelector('.letter-page .step-card');
  const bl=document.querySelector('.sa-bigletter');
  const cs=bl?getComputedStyle(bl):null;
  const next=document.querySelector('.steps-next'); const again=document.querySelector('.say-again');
  const nb=next?next.getBoundingClientRect():null, ab=again?again.getBoundingClientRect():null;
  return {vh:innerHeight, vw:innerWidth, vvh:Math.round(visualViewport.height),
    card:R(card), pic:R(document.querySelector('.sa-pic')), big:R(bl),
    bigFont:cs?cs.fontSize:null, bigDisp:cs?cs.display:null, bigFlex:cs?cs.flex:null,
    sa:R(document.querySelector('.say-along')),
    saStyle:(document.querySelector('.say-along')?document.querySelector('.say-along').getAttribute('style'):null),
    next:nb?[Math.round(nb.left),Math.round(nb.right)]:null,
    again:ab?[Math.round(ab.left),Math.round(ab.right)]:null,
    nextStyle:next?getComputedStyle(next).marginLeft+'/'+getComputedStyle(next).marginRight:null,
    againStyle:again?getComputedStyle(again).marginLeft+'/'+getComputedStyle(again).marginRight:null};
});
console.log('LAYOUT '+JSON.stringify(g));
await p.screenshot({path:'/tmp/m720.png'});
// ---- الصوت ----
const tap=async()=>{ await p.evaluate(()=>{const b=document.querySelector('.say-again'); if(b) b.click();}); };
await p.evaluate(()=>{window.__A.length=0;});
const sample=async(ms)=>{ const out=[]; for(let i=0;i<Math.ceil(ms/40);i++){ out.push((await p.evaluate(()=>window.__playing())).length); await sleep(40);} return Math.max(...out); };
await tap(); console.log('SINGLE max='+await sample(1200));
await sleep(2500);
await p.evaluate(()=>{window.__A.length=0;});
await tap(); await tap(); console.log('DOUBLE max='+await sample(1200));
await sleep(2500);
await p.evaluate(()=>{window.__A.length=0;});
await tap(); await sleep(150); await tap(); await sleep(150); await tap(); console.log('TRIPLE max='+await sample(1200));
srv.kill(); await br.close(); process.exit(0);
