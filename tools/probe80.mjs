import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9741'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,160)));
await p.goto('http://127.0.0.1:9741/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1400);
await p.evaluate(()=>{window.__p=[];if(window.Voice){const o=Voice.play;Voice.play=function(k){window.__p.push(String(k));return o.apply(this,arguments)};const q=Voice.seq;if(q)Voice.seq=function(ks,op){window.__p.push('SEQ:'+JSON.stringify(ks));return q.apply(this,arguments)};}
 try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
// سؤال كلمات: دوس غلط
await p.evaluate(()=>{window.__p=[];const os=[...document.querySelectorAll('.ts-opt')];const t=os.find(o=>!/أَسَد/.test(o.textContent));if(t)t.click();});
await sleep(3500);
console.log('WORDWRONG',JSON.stringify(await p.evaluate(()=>({played:window.__p, fb:(document.querySelector('.ts-fb')||{}).textContent||''}))));
// شاشة المايك: هل «نسخة» ظاهرة؟
await p.evaluate(()=>{location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2600);
await p.evaluate(()=>{const w=document.querySelector('.steps');if(w&&w.__show)w.__show(1);}); await sleep(1500);
const ver=await p.evaluate(()=>({visible:/نسخة/.test(document.body.innerText), verDisplay:(()=>{const v=document.querySelector('.mic-ver');return v?getComputedStyle(v).display:'none-el'})()}));
console.log('VER',JSON.stringify(ver));
await br.close(); srv.kill();
