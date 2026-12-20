import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9023, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu',
  '--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=/tmp/fake_quiet.wav',
  '--autoplay-policy=no-user-gesture-required']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
const res=await page.evaluate(async ()=>{
  if(!window.AudioRec) return {err:'no AudioRec'};
  const levels=[];
  const st=await AudioRec.start({maxMs:6000,onLevel:v=>levels.push(Math.round(v*1000)/1000)});
  if(!st.ok) return {startErr:st.error};
  const samples=[];
  const t0=Date.now();
  for(let i=0;i<14;i++){
    await new Promise(r=>setTimeout(r,250));
    const S=AudioRec.state;
    samples.push({t:Date.now()-t0, voicedMs:S.voicedMs, peak:Math.round((S.peak||0)*1000)/1000, thr:Math.round((S.threshold||0)*1000)/1000, pcmLen:S.pcmLen, frames:S.frames, noise:Math.round((S.noise||0)*1000)/1000});
  }
  const out=await AudioRec.stop();
  return {samples, levelsMax:Math.max(...levels), levelsAvg:Math.round(levels.reduce((a,b)=>a+b,0)/Math.max(1,levels.length)*1000)/1000,
    out:{ms:out.ms,sentMs:out.sentMs,voicedMs:out.voicedMs,peak:Math.round((out.peak||0)*1000)/1000,wavKb:Math.round((out.wav||'').length/1365),gain:out.gain,settings:out.settings}};
});
console.log(JSON.stringify(res).slice(0,2000));
await br.close(); srv.kill();
