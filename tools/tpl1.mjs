import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10611';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1000);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const CASE=[[390,844,56],[360,780,80]];
for (const [W,H,TB] of CASE) {
  const p=await br.newPage();
  await p.evaluateOnNewDocument((tb)=>{
    try{
      Object.defineProperty(window.visualViewport,'height',{configurable:true,get:()=>window.innerHeight-tb});
    }catch(e){}
  },TB);
  await p.setViewport({width:W,height:H,isMobile:true,hasTouch:true});
  try{
    await bootGuest(p,BASE); await sleep(1200);
    await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/1';}); await sleep(5000);
    for (let s=0;s<6;s++){
      const g=await p.evaluate(()=>{
        const R=e=>{if(!e)return null;const q=e.getBoundingClientRect();return [Math.round(q.top),Math.round(q.bottom),Math.round(q.height)];};
        const cards=[...document.querySelectorAll('.letter-page .step-card')];
        const vis=cards.filter(c=>c.offsetParent);
        const nx=document.querySelector('.steps-next');
        const foot=document.querySelector('.steps-foot');
        const vvh=window.visualViewport?window.visualViewport.height:innerHeight;
        const nodes=vis.map(c=>({t:(c.querySelector('.step-h')||{}).textContent||'',r:R(c),
          fig:R(c.querySelector('.sa-pic')), img:R(c.querySelector('.sa-pic img')),
          tp:R(c.querySelector('.tp-box')), opts:R(c.querySelector('.pos-opt,.find-opt,.choice')),
          ovf:c.scrollHeight>c.clientHeight+2}));
        return {vvh:Math.round(vvh), ih:innerHeight, page:R(document.querySelector('.letter-page')),
          steps:R(document.querySelector('.letter-page>.steps')),
          foot:R(foot), next:R(nx), nextTxt:nx?nx.textContent.trim().slice(0,14):'',
          locked:nx?!!(nx.disabled||nx.classList.contains('is-locked')):null,
          nxOver: nx?Math.round(nx.getBoundingClientRect().bottom-vvh):null,
          n:vis.length, nodes, scrollY:Math.round(scrollY), docH:document.documentElement.scrollHeight};
      });
      console.log(`W${W} S${s} `+JSON.stringify(g));
      await p.screenshot({path:`/tmp/tpl-${W}-s${s}.png`});
      const ok=await p.evaluate(()=>{const n=document.querySelector('.steps-next'); if(!n) return false; if(n.disabled) return false; n.click(); return true;});
      if(!ok){console.log(`W${W} stop at S${s} (locked)`);break;}
      await sleep(2600);
    }
  }catch(e){console.log('ERR '+W+' '+String(e).slice(0,120));}
  await p.close();
}
srv.kill(); await br.close(); process.exit(0);
