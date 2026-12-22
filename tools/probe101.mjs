import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9931';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await p.evaluate(()=>{window.__seqEnd=0;window.__seqStart=0;window.__log=[];
  if(!window.__h4&&window.Voice){window.__h4=1;const q=Voice.seq;Voice.seq=function(ks,op){window.__seqStart=Math.round(performance.now());window.__plan=ks;
    var o2=Object.assign({},op||{});o2.onEnd=function(){window.__seqEnd=Math.round(performance.now());try{op&&op.onEnd&&op.onEnd()}catch(e){}};return q.call(Voice,ks,o2)}};
  const orig=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
    var nm=((this.currentSrc||this.src||'').split('/').pop()||'').split('?')[0];
    if(window.__seqStart){ window.__log.push({f:nm,t:Math.round(performance.now()-window.__seqStart)}); }
    if(window.__stallPat && nm.indexOf(window.__stallPat)===0 && !window.__stalled){ window.__stalled=nm; return new Promise(function(){}); }
    return orig.apply(this,arguments);};
});
const round=()=>p.evaluate(()=>(document.body.innerText.match(/جولة\s*\S+\s*من\s*\S+/)||[''])[0]);
const clickWrong=async()=>{await p.evaluate(()=>{const els=[...document.querySelectorAll('button,.opt,.tile')].filter(e=>/^[\u0621-\u064A]$/.test(e.textContent.trim()));const w=els.find(e=>e.textContent.trim()!=='أ');if(w)w.click();});};
await p.evaluate(()=>{location.hash='#/bridge/kg1-ar-let-01';}); await sleep(2600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/العب|اللعبة/.test(x.textContent||''));if(b)b.click();}); await sleep(3200);
console.log('ROUND_START',await round());
// ---- normal run: order + duration
await clickWrong(); await sleep(600);
console.log('NORMAL_AFTER_6s',await round());
await sleep(17000);
let a=await p.evaluate(()=>({log:window.__log,plan:window.__plan,start:window.__seqStart,end:window.__seqEnd}));
console.log('NORMAL_ORDER',JSON.stringify(a.log));
console.log('NORMAL_PLAN',JSON.stringify(a.plan),'DUR_MS',a.end-a.start,'ROUND_AFTER_23s',await round());
// ---- cut one sequence letter clip (stall first clip named letter-*)
await p.evaluate(()=>{window.__seqStart=0;window.__seqEnd=0;window.__log=[];window.__stalled=null;window.__stallPat='letter-';});
await clickWrong(); await sleep(700);
console.log('CUT_STALLED',await p.evaluate(()=>window.__stalled||'none'),'CUT_AFTER_1s',await round());
await sleep(30000);
let b=await p.evaluate(()=>({log:window.__log,plan:window.__plan,start:window.__seqStart,end:window.__seqEnd}));
console.log('CUT_ORDER',JSON.stringify(b.log));
console.log('CUT_DUR_MS',b.end-b.start,'CUT_SEQEND_FIRED',b.end>0,'ROUND_AFTER_31s',await round());
await br.close(); srv.kill();
