import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9811';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
const ok=await bootGuest(p,`http://127.0.0.1:${PORT}`); console.log('BOOT',ok);
// افتح درس السين (12) وخلّصه
// نفتح دروس ١..١١ كمتعلمة عشان السين يبقى مفتوح
await p.evaluate(()=>{for(let i=1;i<=11;i++){const id='kg1-ar-let-'+String(i).padStart(2,'0');App.state.learned['dars_'+id]=true;}try{App.save&&App.save()}catch(e){}});
await p.evaluate(()=>{location.hash='#/home';}); await sleep(500);
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/11';}); await sleep(3000);
const t1=await p.evaluate(()=>({h:(document.querySelector('.step-h')||{}).textContent||'',learned:!!(App.state.learned['dars_kg1-ar-let-12'])}));
console.log('OPEN',JSON.stringify(t1));
// دوس «خلّص الدرس»
const clicked=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/خلّص الدرس|خلصت/.test(x.textContent||''));if(b){b.click();return b.textContent.trim()}return 'none'});
console.log('CLICK',clicked); await sleep(2500);
const t2=await p.evaluate(()=>({learned:!!(App.state.learned['dars_kg1-ar-let-12']),stars:App.state.stars}));
console.log('AFTER',JSON.stringify(t2));
// ارجع للقايمة وشوف البانر
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters';}); await sleep(2500);
const t3=await p.evaluate(()=>{const n=document.querySelector('.dars-locknote');const cards=[...document.querySelectorAll('.dars-card')].slice(10,14).map(c=>({t:c.textContent.replace(/\s+/g,' ').slice(0,18),locked:/locked/.test(c.className),done:/✅/.test(c.textContent)}));return {banner:n?n.textContent.slice(0,60):'none',cards}});
console.log('LIST',JSON.stringify(t3));
await p.screenshot({path:'/tmp/unlock.png'});
await br.close(); srv.kill();
