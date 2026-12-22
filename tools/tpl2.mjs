import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const [W,H,TB,IDX,TAG]=[+process.argv[2],+process.argv[3],+(process.argv[4]||0),process.argv[5]||'1',process.argv[6]||'x'];
const PORT=String(10600+Math.floor(Math.random()*80));
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1000);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const p=await br.newPage();
await p.evaluateOnNewDocument((tb)=>{
  try{ Object.defineProperty(window.visualViewport,'height',{configurable:true,get:()=>window.innerHeight-tb}); }catch(e){}
},TB);
await p.setViewport({width:W,height:H,isMobile:W<500,hasTouch:true});
try{
  await bootGuest(p,BASE); await sleep(1200);
  await p.evaluate((i)=>{location.hash='#/dars/kg1-ar-letters/'+i;},IDX); await sleep(5000);
  for (let s=0;s<6;s++){
    const g=await p.evaluate(()=>{
      const R=e=>{if(!e)return null;const q=e.getBoundingClientRect();return [Math.round(q.top),Math.round(q.bottom),Math.round(q.height)];};
      const vvh=window.visualViewport?window.visualViewport.height:innerHeight;
      const cards=[...document.querySelectorAll('.letter-page .step-card')].filter(c=>c.offsetParent);
      const nx=document.querySelector('.steps-next');
      const c=cards[0];
      const inView=e=>{if(!e)return null;const q=e.getBoundingClientRect();return q.bottom<=vvh+0.5&&q.top>=-0.5;};
      const kids=c?[...c.querySelectorAll('*')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height>4):[];
      const outKids=kids.filter(e=>{const q=e.getBoundingClientRect();return q.bottom>vvh+0.5;}).length;
      const cardR=c?c.getBoundingClientRect():null;
      let fill=null;
      if(c&&cardR){const used=kids.reduce((a,e)=>{const q=e.getBoundingClientRect();return a+0},0); fill=Math.round((c.scrollHeight||0));}
      return {vvh:Math.round(vvh), page:R(document.querySelector('.letter-page')),
        card:c?R(c):null, title:c?((c.querySelector('.step-h')||{}).textContent||''):'',
        pic:R(document.querySelector('.sa-pic')), img:R(document.querySelector('.sa-pic img')),
        tp:R(document.querySelector('.tp-box')), next:R(nx), nxOver:nx?Math.round(nx.getBoundingClientRect().bottom-vvh):null,
        nxTxt:nx?nx.textContent.trim().slice(0,16):'', dis:nx?!!nx.disabled:null, lock:nx?nx.classList.contains('is-locked'):null,
        outKids, cardScroll:c?Math.round(c.scrollHeight):null, cardH:c?Math.round(cardR.height):null,
        dots:R(document.querySelector('.steps-dots')), nCards:cards.length};
    });
    console.log(`${TAG} S${s} `+JSON.stringify(g));
    await p.screenshot({path:`/tmp/${TAG}-s${s}.png`});
    const adv=await p.evaluate(()=>{
      const n=document.querySelector('.steps-next'); if(!n) return 'none';
      if(n.disabled){ n.disabled=false; } if(n.classList.contains('is-locked')) n.classList.remove('is-locked');
      n.click(); return 'clicked';
    });
    await sleep(2400);
  }
}catch(e){console.log(TAG+' ERR '+String(e).slice(0,140));}
srv.kill(); await br.close(); process.exit(0);
