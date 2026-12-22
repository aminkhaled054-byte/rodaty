import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='10006';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await bootGuest(p,`http://127.0.0.1:${PORT}`);
await sleep(2500);
await p.evaluate(()=>{ window.__log=[];
  const hook=()=>{ if(!window.Voice||!window.Voice.play||window.Voice.__h) return false;
    const o=window.Voice.play.bind(window.Voice); window.Voice.play=function(k,op){ window.__log.push(k); return o(k,op); };
    if(window.Voice.seq){ const s=window.Voice.seq.bind(window.Voice); window.Voice.seq=function(l,op){ window.__log.push('SEQ:'+l.join('>')); return s(l,op); }; }
    window.Voice.__h=1; return true; };
  hook(); setInterval(hook,200);
});
const info=await p.evaluate(async ()=>{
  await window.Voice.loadIndex();
  return { hasDeh: window.Voice.has? window.Voice.has('conn-deh-harf'):null,
           hasBaa: window.Voice.has? window.Voice.has('letter-ba'):null,
           nameClipBaa: window.Tests&&window.Tests.nameClip? String(window.Tests.nameClip('بَاء')):null,
           nameClipAlef: window.Tests&&window.Tests.nameClip? String(window.Tests.nameClip('أَلِف')):null };
});
console.log('INFO', JSON.stringify(info));
await p.evaluate(()=>{ window.playWrong(window.Tests.nameClip('بَاء'), window.Tests.nameClip('أَلِف'), {letters:true}); });
await sleep(9000);
console.log('LOG_NAME', JSON.stringify(await p.evaluate(()=>window.__log)));
await p.evaluate(()=>{ window.__log=[]; window.playWrong(window.Voice.wordKey?window.Voice.wordKey('بَطَّة'):null, window.Voice.wordKey?window.Voice.wordKey('قَرَأَ'):null, {letters:false}); });
await sleep(9000);
console.log('LOG_WORD', JSON.stringify(await p.evaluate(()=>window.__log)));
await br.close(); srv.kill();
