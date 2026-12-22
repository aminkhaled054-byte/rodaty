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
        gap: (foot&&card)?Math.round(foot.getBoundingClientRect().top-card.getBoundingClientRect().bottom):null, imgH:(()=>{const i=document.querySelector('.step-card .pre-ill img'); return i?Math.round(i.getBoundingClientRect().height):null;})(), imgBottom:(()=>{const i=document.querySelector('.step-card .pre-ill img'); return i?Math.round(i.getBoundingClientRect().bottom):null;})(), cardBottom:(()=>{const c=document.querySelector('.step-card'); return c?Math.round(c.getBoundingClientRect().bottom):null;})(), vvh:(window.visualViewport?Math.round(window.visualViewport.height):null), cardH:(()=>{const c=document.querySelector('.step-card'); return c?Math.round(c.getBoundingClientRect().height):null;})()};
    });
    console.log('FIT'+H+' '+JSON.stringify(await p.evaluate(()=>{const f=document.querySelector('.sa-pic'); const i=f?f.querySelector('img'):null; return {fit:window.__mergedFit||null, merged:!!document.querySelector('.say-along.is-merged'), figH:f?f.style.height:null, imgInline:i?i.style.height:null, imgCls:i?i.className:null};})));
    console.log('CS'+H+' '+JSON.stringify(await p.evaluate(()=>{const f=document.querySelector('.sa-pic'); const i=f?f.querySelector('img'):null; const cf=f?getComputedStyle(f):null; const ci=i?getComputedStyle(i):null; return {fig:{h:cf&&cf.height,mh:cf&&cf.minHeight,maxh:cf&&cf.maxHeight,flex:cf&&cf.flex,disp:cf&&cf.display}, img:{h:ci&&ci.height,mh:ci&&ci.minHeight,maxh:ci&&ci.maxHeight,pos:ci&&ci.position,disp:ci&&ci.display}};})));
    console.log('H'+H+' '+JSON.stringify(g));
    if(H===600||H===655) await p.screenshot({path:'/tmp/p5-'+H+'.png'});
  }catch(e){ console.log('ERR'+H+' '+String(e).slice(0,90)); }
  await p.close();
}
srv.kill(); await br.close(); process.exit(0);
