import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9309'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){}
  window.__aud=[]; const P=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){ const src=String(this.currentSrc||this.src||'').split('/').pop(); window.__aud.push(src); return P.apply(this,arguments); }; });
await p.goto('http://127.0.0.1:9309/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1800);
const cases=[['أ'],['أسد'],['a'],['cat'],['٣']];
for(const c of cases){
  const r=await p.evaluate(async (txt)=>{ window.__aud.length=0;
    try { if (window.Sound && Sound.say) Sound.say([{t:txt,lang:/[a-z]/i.test(txt)?'en':'ar'}]); } catch(e){ return 'ERR'; }
    await new Promise(r=>setTimeout(r,1500)); return window.__aud.slice(0,3); }, c[0]);
  console.log('SAY '+JSON.stringify(c[0])+' -> '+JSON.stringify(r));
}
await br.close(); srv.kill();
