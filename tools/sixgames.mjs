import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10993';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'});
await sleep(900);
const BASE='http://127.0.0.1:'+PORT;
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const p=await br.newPage();
await p.setViewport({width:360,height:791,deviceScaleFactor:3,isMobile:true,hasTouch:true});
await bootGuest(p,BASE); await sleep(1200);
const keys=['arq-before','arq-bigger','arq-missing','arq-tens','arq-compare','add'];
for (const k of keys) {
  await p.evaluate(()=>{location.hash='#/games';}); await sleep(1500);
  const res=await p.evaluate((key)=>{
    const c=[...document.querySelectorAll('a.game-card')].find(a=>a.getAttribute('href')==='#/game/'+key);
    if(!c) return {found:false};
    const locked=c.classList.contains('locked'); c.click();
    return {found:true, locked};
  },k);
  await sleep(2200);
  const st=await p.evaluate(()=>({hash:location.hash,
    txt:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,90)}));
  console.log(k, JSON.stringify(res), '->', st.hash, '|', st.txt);
}
await p.screenshot({path:'/tmp/v969-six.png'});
await br.close(); srv.kill();
