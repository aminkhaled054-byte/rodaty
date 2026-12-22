import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10031';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const BASE=`http://127.0.0.1:${PORT}`;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:1024,height:768});
await bootGuest(p,BASE); await sleep(1200);
for (const [h,label] of [['#/dars/kg1-ar-let-01','kg1'],['#/dars/pre-ar-let-01','pre'],['#/dars/kg2-ar-let-01','kg2']]) {
  await p.evaluate(x=>{location.hash=x;},h); await sleep(1500);
  await p.evaluate(()=>LevelKid.show({text:'اختبار المابنج',n:1}));
  await sleep(900);
  const r=await p.evaluate(()=>{ const img=document.querySelector('.level-kid');
    const rr=img?img.getBoundingClientRect():null;
    return {lv:LevelKid.level(), voice:LevelKid.voice[LevelKid.level()], src:img?img.getAttribute('src'):null,
            loaded: img? (img.complete && img.naturalWidth>0):null, box: rr?[Math.round(rr.x),Math.round(rr.y),Math.round(rr.width),Math.round(rr.height)]:null}; });
  if(label==='kg1') await p.screenshot({path:'/tmp/map-kg1-1024.png'});
  console.log(label, JSON.stringify(r));
  await p.evaluate(()=>LevelKid.hide());
}
await br.close(); srv.kill();
