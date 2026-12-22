import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10505';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(1200);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
for (const H of [655,640]) {
  const p=await br.newPage();
  await p.setViewport({width:360,height:H,isMobile:true,hasTouch:true});
  try{
    await bootGuest(p,BASE); await sleep(1500);
    await p.evaluate(()=>{location.hash='#/dars/pre-letters/0';}); await sleep(4800);
    console.log('DL'+H+' '+JSON.stringify(await p.evaluate(()=>{const lp=document.querySelector('.letter-page'); return {attr:lp?lp.getAttribute('data-lesson'):null, cls:lp?lp.className:null, bodyCls:document.body.className};})));
    const g=await p.evaluate(()=>{
      const R=e=>{if(!e) return null; const q=e.getBoundingClientRect(); return {t:Math.round(q.top),b:Math.round(q.bottom),h:Math.round(q.height)};};
      const foot=document.querySelector('.steps-foot'); const sa=document.querySelector('.say-again'); const card=document.querySelector('.step-card');
      const bars=[...document.querySelectorAll('.bottom-bar,.tabbar,#tabs,.nav-bar')].map(e=>({c:String(e.className).slice(0,20),r:R(e)}));
      return {vh:innerHeight, foot:R(foot), say:R(sa), card:R(card), bars, scrollH:document.documentElement.scrollHeight,
        footOut: foot?Math.round(foot.getBoundingClientRect().bottom-innerHeight):null,
        sayOut: sa?Math.round(sa.getBoundingClientRect().bottom-innerHeight):null,
        cardOut: card?Math.round(card.getBoundingClientRect().bottom-innerHeight):null,
        heads:[...document.querySelectorAll('.step-h')].map(x=>x.textContent.trim()).slice(0,4)};
    });
    console.log('PRE'+H+' '+JSON.stringify(g));
    await p.screenshot({path:'/tmp/pre-'+H+'.png'});
  }catch(e){ console.log('ERR'+H+' '+String(e).slice(0,100)); }
  await p.close();
}
srv.kill(); await br.close(); process.exit(0);
