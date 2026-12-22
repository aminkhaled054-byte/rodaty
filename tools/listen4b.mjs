import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10515';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1200);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
for (const W of [[390,844],[360,640],[768,1366],[1440,900]]) {
  const p=await br.newPage(); await p.setViewport({width:W[0],height:W[1],isMobile:W[0]<500,hasTouch:true});
  try{
    await bootGuest(p,BASE); await sleep(1300);
    await p.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await sleep(4600);
    const g=await p.evaluate(()=>{
      const R=e=>{if(!e) return null; const q=e.getBoundingClientRect(); return {t:Math.round(q.top),b:Math.round(q.bottom),h:Math.round(q.height)};};
      const card=document.querySelector('.step-card'); const img=document.querySelector('.sa-pic img'); const fig=document.querySelector('.sa-pic');
      const foot=document.querySelector('.steps-foot');
      const says=[...document.querySelectorAll('.say-again')].filter(x=>x.offsetParent).map(x=>R(x));
      return {vh:innerHeight, card:R(card), fig:R(fig), img:R(img), foot:R(foot),
        imgInsideCard: (card&&img)? (img.getBoundingClientRect().top>=card.getBoundingClientRect().top-1 && img.getBoundingClientRect().bottom<=card.getBoundingClientRect().bottom+1):null,
        cardGapToFoot: (card&&foot)? Math.round(foot.getBoundingClientRect().top-card.getBoundingClientRect().bottom):null,
        says, footOut: foot?Math.round(foot.getBoundingClientRect().bottom-innerHeight):null};
    });
    console.log('STYLE'+W[0]+' '+JSON.stringify(await p.evaluate(()=>{const i=document.querySelector('.sa-pic img'); const f=document.querySelector('.sa-pic'); return {imgCss:i?i.style.cssText.slice(0,220):null, imgAttr:i?[i.getAttribute('width'),i.getAttribute('height')]:null, figCss:f?f.style.cssText.slice(0,200):null, nat:i?[i.naturalWidth,i.naturalHeight]:null};})));
    console.log('S'+W[0]+' '+JSON.stringify(g));
    await p.screenshot({path:'/tmp/ls-'+W[0]+'.png'});
  }catch(e){ console.log('S'+W[0]+' ERR '+String(e).slice(0,60)); }
  await p.close();
}
srv.kill(); await br.close(); process.exit(0);
