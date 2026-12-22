import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const sites=[
  ['pages','https://aminkhaled054-byte.github.io/rodaty'],
  ['server','https://hamza.mofawadpro.tech']
];
for (const [tag,base] of sites){
  const p=await br.newPage();
  await p.setViewport({width:360,height:791,deviceScaleFactor:3,isMobile:true,hasTouch:true});
  await p.evaluateOnNewDocument(()=>{ try{localStorage.setItem('rodaty.stars.total','22');}catch(e){} });
  const ok=await bootGuest(p,base);
  await sleep(1800);
  const ver=await p.evaluate(()=>({build:window.__buildInfo||window.APP_VER||null, sw:(navigator.serviceWorker&&navigator.serviceWorker.controller)?'ctl':'none'}));
  await p.evaluate(()=>{location.hash='#/cert';}); await sleep(2600);
  const cert=await p.evaluate(()=>({
    nameLine: !!document.querySelector('.cert .name'),
    lines:[...document.querySelectorAll('.cert div,.cert h2')].map(x=>x.textContent.trim()).filter(Boolean),
    dash:[...document.querySelectorAll('.cert div')].some(x=>x.textContent.trim()==='—')
  }));
  await p.screenshot({path:'/tmp/v970-'+tag+'-cert.png'});
  await p.evaluate(()=>{location.hash='#/game/arq-before';}); await sleep(2600);
  const game=await p.evaluate(()=>({hash:location.hash,
    body:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,130)}));
  await p.screenshot({path:'/tmp/v970-'+tag+'-game.png'});
  console.log(tag, 'boot='+ok, JSON.stringify(ver), JSON.stringify(cert), JSON.stringify(game));
  await p.close();
}
await br.close();
