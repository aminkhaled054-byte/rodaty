import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9973';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for(const [W,H] of [[768,1366],[1440,900]]){
  const p=await br.newPage(); await p.setViewport({width:W,height:H,isMobile:false,hasTouch:false});
  p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,100)));
  await bootGuest(p,`http://127.0.0.1:${PORT}`);
  // اللعبة
  await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/bridge/kg1-ar-let-01';}); await sleep(2400);
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/العب|اللعبة/.test(x.textContent||''));if(b)b.click();}); await sleep(2600);
  const game=await p.evaluate(()=>{const c=document.querySelector('.play-card,.play,.play-host > *');const r=c?c.getBoundingClientRect():null;
    return {card:r?[Math.round(r.width),Math.round(r.left)]:null,vw:innerWidth}});
  // الاختبار
  await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
  const test=await p.evaluate(()=>{const q=document.querySelector('.ts-q');const r=q?q.getBoundingClientRect():null;
    return {card:r?[Math.round(r.width),Math.round(r.left),Math.round(r.top)]:null,vw:innerWidth,vh:innerHeight}});
  // الرئيسية
  await p.evaluate(()=>{location.hash='#/home';}); await sleep(2400);
  const home=await p.evaluate(()=>{const h=document.querySelector('.hero,.home-hero,.hero-card');const r=h?h.getBoundingClientRect():null;
    const kid=document.querySelector('.hk-kid,.home-kid,.hero-kid');const k=kid?kid.getBoundingClientRect():null;
    return {hero:r?[Math.round(r.width),Math.round(r.height),Math.round(r.top)]:null,kid:k?[Math.round(k.width),Math.round(k.height),Math.round(k.top)]:null}});
  console.log(W+'x'+H,'GAME',JSON.stringify(game),'TEST',JSON.stringify(test),'HOME',JSON.stringify(home));
  await p.screenshot({path:`/tmp/big-${W}-home.png`});
  await p.close();
}
await br.close(); srv.kill();
