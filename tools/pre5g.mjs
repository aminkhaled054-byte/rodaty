import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10507';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1200);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
for (const H of [520,600,640,655,740]) {
  const p=await br.newPage();
  await p.setViewport({width:360,height:H,isMobile:true,hasTouch:true});
  try{
    await bootGuest(p,BASE); await sleep(1400);
    await p.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await sleep(4600);
    const g=await p.evaluate(()=>{
      const R=e=>{if(!e) return null; const q=e.getBoundingClientRect(); return {t:Math.round(q.top),b:Math.round(q.bottom),h:Math.round(q.height)};};
      const foot=document.querySelector('.steps-foot'); const sa=document.querySelector('.say-again'); const card=document.querySelector('.step-card'); const nx=document.querySelector('.steps-next');
      return {vh:innerHeight, foot:R(foot), say:R(sa), card:R(card), next:R(nx),
        footOut: foot?Math.round(foot.getBoundingClientRect().bottom-innerHeight):null,
        sayOut: sa?Math.round(sa.getBoundingClientRect().bottom-innerHeight):null,
        nextOut: nx?Math.round(nx.getBoundingClientRect().bottom-innerHeight):null,
        gap: (foot&&card)?Math.round(foot.getBoundingClientRect().top-card.getBoundingClientRect().bottom):null, imgH:(()=>{const i=document.querySelector('.step-card .say-along.is-merged .sa-pic img'); return i?Math.round(i.getBoundingClientRect().height):null;})(), imgBottom:(()=>{const i=document.querySelector('.step-card .say-along.is-merged .sa-pic img'); return i?Math.round(i.getBoundingClientRect().bottom):null;})(), cardBottom:(()=>{const c=document.querySelector('.step-card'); return c?Math.round(c.getBoundingClientRect().bottom):null;})(), vvh:(window.visualViewport?Math.round(window.visualViewport.height):null), cardH:(()=>{const c=document.querySelector('.step-card'); return c?Math.round(c.getBoundingClientRect().height):null;})()};
    });
    console.log('CARD'+H+' '+JSON.stringify(await p.evaluate(()=>{const c=document.querySelector('.step-card'); const cs=getComputedStyle(c); const sa=document.querySelector('.say-along'); const fig=document.querySelector('.sa-pic'); return {inline:c.style.height||null, h:cs.height, mh:cs.maxHeight, flex:cs.flex, saH:sa?getComputedStyle(sa).height:null, saInline:sa?sa.style.height:null, figH:fig?getComputedStyle(fig).height:null, figInline:fig?fig.style.height:null};})));
    console.log('H'+H+' '+JSON.stringify(g));
    if(H===600||H===655) await p.screenshot({path:'/tmp/p5-'+H+'.png'});
  }catch(e){ console.log('ERR'+H+' '+String(e).slice(0,90)); }
  await p.close();
}
srv.kill(); await br.close(); process.exit(0);
