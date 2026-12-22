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
const M=async(tag)=>{
  const g=await p.evaluate(()=>{
    const R=e=>{if(!e)return null;const q=e.getBoundingClientRect();return [Math.round(q.top),Math.round(q.bottom),Math.round(q.height)];};
    const vvh=window.visualViewport?window.visualViewport.height:innerHeight;
    const cards=[...document.querySelectorAll('.letter-page .step-card')].filter(c=>c.offsetParent);
    const nx=document.querySelector('.steps-next');
    const c=cards[0]||null;
    const kids=c?[...c.querySelectorAll('*')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height>4):[];
    const outKids=kids.filter(e=>{const q=e.getBoundingClientRect();return q.bottom>vvh+0.5;}).length;
    const cardR=c?c.getBoundingClientRect():null;
    const below=nx?Math.round(nx.getBoundingClientRect().bottom-vvh):null;
    return {vvh:Math.round(vvh), page:R(document.querySelector('.letter-page')),
      card:c?R(c):null, title:c?((c.querySelector('.step-h')||{}).textContent||''):'',
      pic:R(document.querySelector('.sa-pic')), img:R(document.querySelector('.sa-pic img')),
      canvas:R(c?c.querySelector('canvas'):null), foot:R(document.querySelector('.steps-foot')),
      next:R(nx), below, dis:nx?!!nx.disabled:null, outKids,
      empty:c&&cardR?Math.round(100*(1-(c.scrollHeight||0)/cardR.height)):null,
      dots:[...document.querySelectorAll('.steps-dots .step-dot')].filter(d=>!d.classList.contains('is-ghost')).length, all:cards.map(x=>[((x.querySelector('.step-h')||{}).textContent||'?'),Math.round(x.getBoundingClientRect().height)])};
  });
  console.log(`${TAG} ${tag} `+JSON.stringify(g));
  await p.screenshot({path:`/tmp/${TAG}-${tag}.png`});
};
try{
  await bootGuest(p,BASE); await sleep(1200);
  await p.evaluate((i)=>{location.hash='#/dars/kg1-ar-letters/'+i;},IDX); await sleep(5000);
  const n=await p.evaluate(()=>[...document.querySelectorAll('.steps-dots .step-dot')].filter(d=>!d.classList.contains('is-ghost')).length);
  for(let k=1;k<=n;k++){
    await p.evaluate((kk)=>{const d=document.querySelector('.steps-dots .step-dot[data-step="'+kk+'"]'); if(d) d.click();},k);
    await sleep(2000);
    await M('s'+k);
  }
}catch(e){console.log(TAG+' ERR '+String(e).slice(0,140));}
srv.kill(); await br.close(); process.exit(0);
