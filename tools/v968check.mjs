import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10991';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(900);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const p=await br.newPage();
await p.setViewport({width:360,height:791,deviceScaleFactor:3,isMobile:true,hasTouch:true});
const log=(...a)=>console.log(...a);

// نجوم: نزرع ٢٢ نجمة قبل التحميل، والعدّاد لازم يقول ٢٢ مش «ولا نجمة»
await p.evaluateOnNewDocument(()=>{ try{localStorage.setItem('rodaty.stars.total','22');}catch(e){} });
await bootGuest(p,BASE); await sleep(1500);
log('stars22:', JSON.stringify(await p.evaluate(()=>{
  const e=document.getElementById('star-count');
  return {txt:(e?e.textContent:'-'), stars:window.App&&App.state?App.state.stars:null};
})));

// الشهادة
await p.evaluate(()=>{location.hash='#/cert';}); await sleep(2200);
const cert=await p.evaluate(()=>{
  const t=document.body.innerText||'';
  return {hasBatal:/بَطَل|بطل عالم/.test(t), head:(t.split('\n').filter(Boolean).slice(0,6)).join(' | ')};
});
log('cert:', JSON.stringify(cert));
await p.screenshot({path:'/tmp/v968-cert.png'});

// لوحة الأبوين
await p.evaluate(()=>{location.hash='#/parents';}); await sleep(2000);
const par=await p.evaluate(()=>{
  const t=document.body.innerText||'';
  return {hash:location.hash, hasBatal:/بَطَل/.test(t), names:[...document.querySelectorAll('.rr-name')].map(x=>x.textContent)};
});
log('parents:', JSON.stringify(par));
await p.screenshot({path:'/tmp/v968-parents.png'});

// الألعاب: الدوسة على لعبة مقفولة لازم تفتحها
await p.evaluate(()=>{location.hash='#/games';}); await sleep(2500);
const games=await p.evaluate(()=>{
  const cards=[...document.querySelectorAll('a.game-card')];
  return {n:cards.length, locked:cards.filter(c=>c.classList.contains('locked')).length,
    hrefs:cards.map(c=>c.getAttribute('href'))};
});
log('games-before:', JSON.stringify(games));
const clicked=await p.evaluate(()=>{
  const cards=[...document.querySelectorAll('a.game-card')];
  const c=cards.find(x=>x.classList.contains('locked'))||cards[0];
  if(!c) return null;
  const h=c.getAttribute('href'); c.click(); return h;
});
await sleep(2600);
const after=await p.evaluate(()=>({hash:location.hash,
  title:(document.querySelector('.screen h1,.page-title')||{}).textContent||'',
  body:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,120)}));
log('games-click:', clicked, '=>', JSON.stringify(after));
await p.screenshot({path:'/tmp/v968-game.png'});
await br.close(); srv.kill();
