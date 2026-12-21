import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9327'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu',
 '--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=/tmp/alef.wav',
 '--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9327/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1500);
await p.evaluate(()=>{ location.hash='#/dars/pre-letters/0'; }); await sleep(3200);
await p.evaluate(()=>{ const w=document.querySelector('.steps'); if(w&&w.__complete) w.__complete(0); }); await sleep(300);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.steps-next')].find(x=>x.offsetParent); if(b&&!b.disabled)b.click(); }); await sleep(2000);
const perm=await p.evaluate(async()=>{ try{ const s=await navigator.mediaDevices.getUserMedia({audio:true}); s.getTracks().forEach(t=>t.stop()); return 'granted'; }catch(e){ return 'denied:'+e.name; } });
console.log('PERM '+perm);
await p.screenshot({path:'/downloads/tour/v645-mic-step2.png'});
const times=[];
for(let i=0;i<3;i++){
  const t0=Date.now();
  const clicked=await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].filter(x=>x.offsetParent).find(x=>/دوس|المايك|🎤/.test(x.textContent||'')||/mic/.test(x.className||'')); if(b){b.click(); return b.className||b.textContent;} return null; });
  if(!clicked){ console.log('NOMIC'); break; }
  let done=null;
  for(let w=0;w<40;w++){ await sleep(250);
    const st=await p.evaluate(()=>({hint:(document.querySelector('.mic-hint,.mic-round,.asr-line')||{}).textContent||'', hash:location.hash,
      ok:/تمام|برافو|صح|سمعتك/.test((document.querySelector('.mic-hint')||{}).textContent||'')}));
    if(st.hash.indexOf('#/bridge')>=0 || st.ok){ done=Date.now()-t0; break; } }
  times.push({click:clicked, ms:done});
  await sleep(800);
}
console.log('TIMES '+JSON.stringify(times));
await br.close(); srv.kill();
